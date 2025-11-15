import { Midi } from '@tonejs/midi'
import { readFileSync, writeFileSync } from 'fs'

// Key signature mapping - same as in the app
const keyToNotes: { [key: string]: string[] } = {
  // Sharps
  C: ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'],
  G: ['C', 'C#', 'D', 'D#', 'E', 'F♮', 'F', 'G', 'G#', 'A', 'A#', 'B'],
  D: ['C♮', 'C', 'D', 'D#', 'E', 'F♮', 'F', 'G', 'G#', 'A', 'A#', 'B'],
  A: ['C♮', 'C', 'D', 'D#', 'E', 'F♮', 'F', 'G♮', 'G', 'A', 'A#', 'B'],
  E: ['C♮', 'C', 'D♮', 'D', 'E', 'F♮', 'F', 'G♮', 'G', 'A', 'A#', 'B'],
  B: ['C♮', 'C', 'D♮', 'D', 'E', 'F♮', 'F', 'G♮', 'G', 'A♮', 'A', 'B'],
  'F#': ['C♮', 'C', 'D♮', 'D', 'E♮', 'E', 'F', 'G♮', 'G', 'A♮', 'A', 'B'],
  'C#': ['B', 'C', 'D♮', 'D', 'E♮', 'E', 'F', 'G♮', 'G', 'A♮', 'A', 'B♮'],

  // Flats
  F: ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B', 'B♮'],
  Bb: ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'],
  Eb: ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'],
  Ab: ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'],
  Db: ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'],
  Gb: ['C♭', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'],
  Cb: ['C♭', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'],
}

function getKey(midiNote: number, keySignature: string): string {
  return keyToNotes[keySignature]?.[midiNote % 12] || 'C'
}

function getOctave(midiNote: number): number {
  return Math.floor((midiNote - 12) / 12)
}

function midiToNoteName(midiNote: number, keySignature: string): string {
  const key = getKey(midiNote, keySignature)
  const octave = getOctave(midiNote)
  return `${key}${octave}`
}

async function generateMetadataTemplate(midiPath: string, outputPath: string) {
  try {
    const buffer = readFileSync(midiPath)
    const midi = new Midi(buffer)

    console.log(`Processing ${midiPath}...`)
    console.log(`Duration: ${midi.duration.toFixed(2)} seconds`)

    // Get the key signature from the MIDI file
    const keySignature = midi.header.keySignatures?.[0]?.key || 'C'
    console.log(`Key signature: ${keySignature}`)

    // Collect all notes from all tracks
    const allNotes: Array<{ time: number; midiNote: number; duration: number }> = []

    midi.tracks.forEach((track, trackIndex) => {
      console.log(`Track ${trackIndex}: ${track.notes.length} notes`)
      track.notes.forEach(note => {
        allNotes.push({
          time: parseFloat(note.time.toFixed(3)),
          midiNote: note.midi,
          duration: parseFloat(note.duration.toFixed(3))
        })
      })
    })

    // Sort by time
    allNotes.sort((a, b) => a.time - b.time)

    console.log(`Total notes: ${allNotes.length}`)

    // Create metadata structure
    const metadata = {
      version: 1,
      songId: midiPath.split('/').pop(),
      keySignature,
      description: "Metadata for hand and finger assignments. Use 'L' or 'R' for hand, and 1-5 for finger (thumb to pinky). Note names match what you see in the UI based on the song's key signature.",
      notes: allNotes.map(note => ({
        time: note.time,
        midiNote: note.midiNote,
        noteName: midiToNoteName(note.midiNote, keySignature),  // Human-readable note name using key signature
        duration: note.duration,
        hand: " ",      // "L" or "R" - to be filled in
        finger: 0       // 1-5 (thumb to pinky) - to be filled in
      }))
    }

    // Write to file
    writeFileSync(outputPath, JSON.stringify(metadata, null, 2))
    console.log(`\nMetadata template written to: ${outputPath}`)
    console.log(`\nYou can now edit this file to add hand and finger assignments.`)
    console.log(`Example entry:`)
    console.log(`{`)
    console.log(`  "time": 1.234,`)
    console.log(`  "midiNote": 60,`)
    console.log(`  "noteName": "C4",`)
    console.log(`  "duration": 0.5,`)
    console.log(`  "hand": "R",     // "L" for left, "R" for right`)
    console.log(`  "finger": 3      // 1-5 (thumb to pinky)`)
    console.log(`}`)

  } catch (e) {
    console.error(`Error generating metadata:`, e)
  }
}

// Get song filename from command line argument
const songFilename = process.argv[2]

if (!songFilename) {
  console.error('Usage: bun generate-metadata-template.ts <song-filename>')
  console.error('Example: bun generate-metadata-template.ts clair-de-lune-4.mid')
  process.exit(1)
}

const basePath = '/Users/chris/Documents/git/sightread/public/music/songs'
const midiPath = `${basePath}/${songFilename}`
const metadataPath = `${basePath}/${songFilename.replace('.mid', '')}.metadata.json`

await generateMetadataTemplate(midiPath, metadataPath)
