export async function fileToDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (typeof e.target?.result !== 'string') {
        return reject(new Error('Failed to read file'));
      }
      resolve({
        type: 'file',
        mediaType: file.type,
        url: e.target.result,
        filename: file.name,
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
