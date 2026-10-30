/**
 * Stimme fuer die Sprachausgabe waehlen (0.9.89).
 *
 * Ohne Auswahl nimmt der Browser seine Standardstimme -- und die ist je nach Browser und Geraet eine
 * Online-Stimme (Chrome "Google ...", Edge "Online (Natural)"): Dann gehen die vorgelesenen Texte
 * (Zahlen, Namen, Notizen, Zusammenfassung) an den Anbieter. Die App bevorzugt deshalb eine deutsche
 * Stimme, die auf dem Geraet laeuft (`localService`). Gibt es keine, bleibt es bei der Standardstimme;
 * die Diktat-Rueckfrage und die Hilfe sagen das ehrlich.
 */
export function waehleLokaleStimme(): SpeechSynthesisVoice | null {
  try {
    const stimmen = window.speechSynthesis.getVoices();
    return stimmen.find((v) => v.lang.toLowerCase().startsWith("de") && v.localService) ?? null;
  } catch {
    return null;
  }
}
