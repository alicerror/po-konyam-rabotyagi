export function keepWords(text: string) {
  const shortWord = /(^|[\s\u00a0])(в|во|с|со|к|ко|у|о|об|обо|от|до|из|за|на|по|под|над|при|без|для|и|а|но)[ \t]+(?=\S)/giu;
  return text.replace(shortWord, '$1$2\u00a0').replace(shortWord, '$1$2\u00a0');
}
