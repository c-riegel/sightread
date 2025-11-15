import { Midi } from '@tonejs/midi'
import { readFileSync } from 'fs'

const buffer = readFileSync('/Users/chris/Documents/git/sightread/public/music/songs/clair-de-lune-4.mid')
const midi = new Midi(buffer)

console.log('Key Signatures:', midi.header.keySignatures)
console.log('Meta:', midi.header.meta)

// Check the first few notes
console.log('\nFirst few notes:')
midi.tracks[0].notes.slice(0, 4).forEach(note => {
  console.log(`  MIDI ${note.midi}: ${note.name} at time ${note.time}`)
})
