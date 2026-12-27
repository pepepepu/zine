import { describe, expect, it } from "vitest";
import {
  PhotoTooLargeError,
  describeRejections,
  receivePhotos,
} from "./uploadPlan";
import { MAX_FILE_SIZE, PAGE_LABELS } from "./zineLayout";

const createPhoto = (name: string, size = 1, type = "image/jpeg") => {
  const file = new File(["x"], name, { type });
  Object.defineProperty(file, "size", { value: size });
  return file;
};

const createPhotos = (count: number) =>
  Array.from({ length: count }, (_, index) => createPhoto(`${index + 1}.jpg`));

const fill = (...labels: string[]) =>
  PAGE_LABELS.map((label) => labels.includes(label));

const upload = async (
  files: File[],
  filled = fill(),
  start: number | null = null,
  cancelAfter = Infinity,
) => {
  const placed: string[] = [];
  const released: string[] = [];
  let prepared = 0;
  const report = await receivePhotos(files, start, {
    prepare: async ({ name }) => {
      prepared += 1;
      if (name.endsWith(".heic")) throw new Error("imagem ilegível");
      if (name.startsWith("enorme")) throw new PhotoTooLargeError();
      return name;
    },
    place: (index, name) => {
      filled[index] = true;
      placed.push(`${PAGE_LABELS[index]}: ${name}`);
    },
    release: (name) => released.push(name),
    getFilled: () => filled,
    isActive: () => prepared < cancelAfter,
    onProgress: () => {},
  });
  return { report, placed, released };
};

describe("distribuição de várias fotos", () => {
  it("preenche um zine vazio da capa ao verso", async () => {
    const { placed } = await upload(createPhotos(8));
    expect(placed).toEqual([
      "Capa: 1.jpg",
      "Pág 1: 2.jpg",
      "Pág 2: 3.jpg",
      "Pág 3: 4.jpg",
      "Pág 4: 5.jpg",
      "Pág 5: 6.jpg",
      "Pág 6: 7.jpg",
      "Verso: 8.jpg",
    ]);
  });

  it("pula as páginas ocupadas", async () => {
    const filled = fill("Capa", "Pág 2", "Pág 3");
    const { placed } = await upload(createPhotos(3), filled);
    expect(placed).toEqual(["Pág 1: 1.jpg", "Pág 4: 2.jpg", "Pág 5: 3.jpg"]);
  });

  it("troca a página escolhida e segue pelas vazias, dando a volta", async () => {
    const filled = fill("Pág 5", "Verso");
    const { placed } = await upload(createPhotos(4), filled, 3);
    expect(placed).toEqual([
      "Pág 5: 1.jpg",
      "Pág 6: 2.jpg",
      "Capa: 3.jpg",
      "Pág 1: 4.jpg",
    ]);
  });

  it("conta as fotos que não couberam", async () => {
    const { report, placed } = await upload(createPhotos(10));
    expect(placed).toHaveLength(8);
    expect(describeRejections(report)).toBe(
      "2 fotos não couberam porque o zine tem 8 páginas.",
    );
  });

  it("para quando o zine é recomeçado no meio do envio", async () => {
    const { placed, released } = await upload(createPhotos(4), fill(), null, 2);
    expect(placed).toEqual(["Capa: 1.jpg"]);
    expect(released).toEqual(["2.jpg"]);
  });
});

describe("arquivos recusados", () => {
  it("recusa a foto que não abre sem ocupar página nem gastar vaga", async () => {
    const files = [createPhoto("a.heic", 1, "image/heic"), ...createPhotos(8)];
    const { report, placed } = await upload(files);
    expect(placed).toHaveLength(8);
    expect(placed[0]).toBe("Capa: 1.jpg");
    expect(report).toMatchObject({ unreadable: 1, overflow: 0 });
    expect(describeRejections(report)).toBe(
      "1 foto não abre neste navegador: salve como jpg e envie de novo.",
    );
  });

  it("mantém a foto atual quando a substituta não abre", async () => {
    const { placed } = await upload([createPhoto("a.heic")], fill("Capa"), 0);
    expect(placed).toEqual([]);
  });

  it("recusa acima do limite de tamanho ou de pixels", async () => {
    const { report, placed } = await upload([
      createPhoto("limite.jpg", MAX_FILE_SIZE),
      createPhoto("grande.jpg", MAX_FILE_SIZE + 1),
      createPhoto("enorme.jpg"),
    ]);
    expect(placed).toEqual(["Capa: limite.jpg"]);
    expect(describeRejections(report)).toBe(
      "2 fotos passaram de 30 MB ou 50 megapixels e ficaram de fora.",
    );
  });

  it("separa o que não é imagem sem deixar página vazia no meio", async () => {
    const { report, placed } = await upload([
      createPhoto("texto.pdf", 1, "application/pdf"),
      createPhoto("sem-tipo.png", 1, ""),
      createPhoto("sem-tipo.txt", 1, ""),
      createPhoto("foto.jpg"),
    ]);
    expect(placed).toEqual(["Capa: sem-tipo.png", "Pág 1: foto.jpg"]);
    expect(report.notImage).toBe(2);
  });

  it("não avisa nada quando tudo coube", async () => {
    const { report } = await upload(createPhotos(8));
    expect(describeRejections(report)).toBe("");
  });
});
