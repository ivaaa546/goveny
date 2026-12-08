/**
 * Sube una imagen al servidor y devuelve su URL pública.
 * `kind` indica el destino (p. ej. 'logo'); `errorMessage` se muestra si la subida falla.
 */
export async function uploadImage(
  file: File,
  options: { kind?: string; errorMessage?: string } = {}
): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  if (options.kind) formData.append('kind', options.kind);

  const token = localStorage.getItem('token');
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/uploads`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  if (!res.ok) throw new Error(options.errorMessage ?? 'Error subiendo imagen');
  const data = await res.json();
  return data.url;
}
