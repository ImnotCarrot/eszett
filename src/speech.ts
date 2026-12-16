// Chrome loads the voices in the background, so the first call only asks for them.
window.speechSynthesis?.getVoices()

export function speak(text: string, rate = 1) {
  const synth = window.speechSynthesis
  if (!synth) return false

  const voices = synth.getVoices()
  const german = voices.filter((voice) => voice.lang.startsWith('de'))
  if (voices.length > 0 && german.length === 0) return false

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'de-DE'
  utterance.voice = german.find((voice) => voice.lang === 'de-DE') ?? german[0] ?? null
  utterance.rate = rate

  synth.cancel()
  synth.speak(utterance)
  return true
}
