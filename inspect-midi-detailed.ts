import { Midi } from '@tonejs/midi'
import { readFileSync } from 'fs'

async function inspectMidiDetailed(filepath: string, name: string) {
  try {
    const buffer = readFileSync(filepath)
    const midi = new Midi(buffer)

    console.log('\n' + '='.repeat(60))
    console.log(name)
    console.log('='.repeat(60))
    console.log(`Duration: ${midi.duration.toFixed(2)} seconds`)
    console.log(`Number of tracks: ${midi.tracks.length}`)
    console.log()

    midi.tracks.forEach((track, i) => {
      console.log(`Track ${i}:`)
      console.log(`  Name: "${track.name}"`)
      console.log(`  Instrument: ${track.instrument.name} (program: ${track.instrument.number})`)
      console.log(`  Channel: ${track.channel}`)
      console.log(`  Notes: ${track.notes.length}`)

      if (track.notes.length > 0) {
        const midiNotes = track.notes.map(n => n.midi)
        const minNote = Math.min(...midiNotes)
        const maxNote = Math.max(...midiNotes)
        const avgNote = midiNotes.reduce((a, b) => a + b, 0) / midiNotes.length
        console.log(`  Note range: ${minNote} to ${maxNote}`)
        console.log(`  Average note: ${avgNote.toFixed(2)}`)

        // Check if notes suggest left vs right hand
        if (avgNote < 60) {
          console.log(`  → Likely LEFT HAND (avg < middle C)`)
        } else {
          console.log(`  → Likely RIGHT HAND (avg >= middle C)`)
        }
      }
      console.log()
    })

    // Now let's see if we can group notes by some other criteria
    console.log('Analyzing note distribution:')
    const allNotes = midi.tracks.flatMap(t => t.notes)
    console.log(`Total notes across all tracks: ${allNotes.length}`)

    // Try to split by note range (common method for hand separation)
    const splitPoint = 60 // Middle C
    const lowNotes = allNotes.filter(n => n.midi < splitPoint)
    const highNotes = allNotes.filter(n => n.midi >= splitPoint)
    console.log(`Notes below middle C (likely left): ${lowNotes.length}`)
    console.log(`Notes at/above middle C (likely right): ${highNotes.length}`)
    console.log()

  } catch (e) {
    console.error(`Error inspecting ${name}:`, e)
  }
}

await inspectMidiDetailed(
  '/Users/chris/Documents/git/sightread/public/music/songs/clair-de-lune.mid',
  'Clair de Lune (Original)'
)
await inspectMidiDetailed(
  '/Users/chris/Documents/git/sightread/public/music/songs/clair-de-lune-3.mid',
  'Clair de Lune 3'
)
await inspectMidiDetailed(
  '/Users/chris/Documents/git/sightread/public/music/songs/clair-de-lune-4.mid',
  'Clair de Lune 4'
)
