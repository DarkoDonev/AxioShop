export function download(fileName: string, blob: Blob) {
  let link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.setAttribute('visibility', 'hidden');
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
