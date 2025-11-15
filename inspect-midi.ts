import { Midi } from '@tonejs/midi'
import { readFileSync } from 'fs'

async function inspectMidi(filepath: string, name: string) {
  try {
    const buffer = readFileSync(filepath)
    const midi = new Midi(buffer)

    console.log('\n' + '='.repeat(60))
    console.log(name)
    console.log('='.repeat(60))
    console.log(`Duration: ${midi.duration.toFixed(2)} seconds`)
    console.log(`PPQ (ticks per quarter note): ${midi.header.ppq}`)
    console.log(`Number of tracks: ${midi.tracks.length}`)
    console.log(`Tempo changes: ${midi.header.tempos.length}`)
    if (midi.header.tempos.length > 0) {
      console.log(`  Initial tempo: ${midi.header.tempos[0].bpm.toFixed(2)} BPM`)
    }
    console.log(`Time signatures: ${midi.header.timeSignatures.length}`)
    if (midi.header.timeSignatures.length > 0) {
      const ts = midi.header.timeSignatures[0]
      console.log(`  Initial time signature: ${ts.timeSignature[0]}/${ts.timeSignature[1]}`)
    }
    console.log()

    midi.tracks.forEach((track, i) => {
      console.log(`Track ${i}: ${track.name || '(unnamed)'}`)
      console.log(`  Instrument: ${track.instrument.name} (program: ${track.instrument.number})`)
      console.log(`  Channel: ${track.channel}`)
      console.log(`  Notes: ${track.notes.length}`)

      if (track.notes.length > 0) {
        const midiNotes = track.notes.map(n => n.midi)
        const minNote = Math.min(...midiNotes)
        const maxNote = Math.max(...midiNotes)
        console.log(`  Note range: ${minNote} to ${maxNote}`)
      }

      console.log(`  Control changes: ${track.controlChanges.length}`)
      console.log(`  Pitch bends: ${track.pitchBends.length}`)
      console.log()
    })
  } catch (e) {
    console.error(`Error inspecting ${name}:`, e)
  }
}

await inspectMidi(
  '/Users/chris/Documents/git/sightread/public/music/songs/clair-de-lune-3.mid',
  'Clair de Lune 3'
)
await inspectMidi(
  '/Users/chris/Documents/git/sightread/public/music/songs/clair-de-lune-4.mid',
  'Clair de Lune 4'
)
