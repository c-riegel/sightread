import { readFileSync, writeFileSync } from 'fs'

const oldPath = '/Users/chris/Documents/git/sightread/public/music/songs/clair-de-lune-4.metadata.json.backup'
const newPath = '/Users/chris/Documents/git/sightread/public/music/songs/clair-de-lune-4.metadata.json'

// Read both files
const oldData = JSON.parse(readFileSync(oldPath, 'utf-8'))
const newData = JSON.parse(readFileSync(newPath, 'utf-8'))

// Create a map of old annotations by time + midiNote
const annotationsMap = new Map<string, { hand: string; finger: number }>()

for (const note of oldData.notes) {
  // Only save annotations that have been filled in
  if (note.hand !== ' ' || note.finger !== 0) {
    const key = `${note.time}-${note.midiNote}`
    annotationsMap.set(key, {
      hand: note.hand,
      finger: note.finger
    })
  }
}

// Apply annotations to new data
for (const note of newData.notes) {
  const key = `${note.time}-${note.midiNote}`
  const annotation = annotationsMap.get(key)
  if (annotation) {
    note.hand = annotation.hand
    note.finger = annotation.finger
  }
}

// Write the merged data
writeFileSync(newPath, JSON.stringify(newData, null, 2))
console.log(`Merged ${annotationsMap.size} annotations into new metadata file`)
