export const isInAppBrowser = () =>
  /Instagram|FBAN|FBAV|FB_IAB/i.test(navigator.userAgent);

export const downloadFile = (url: string, name: string) => {
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
};
