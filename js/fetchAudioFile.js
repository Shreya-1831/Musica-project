export async function fetchAudioFile(songTitle) {
  const formattedTitle = songTitle
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');

  const path = `/audio/${formattedTitle}.mp3`;

  try {
    const response = await fetch(path, { method: 'HEAD' });
    if (response.ok) {
      console.log(`Audio found at: ${path}`);
      return path;
    }
  } catch (error) {
    console.warn(`Audio not found at: ${path}`);
  }

  console.warn(`No audio file found for: ${songTitle}`);
  return null;
}
