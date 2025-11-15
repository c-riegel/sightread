import { Midi } from '@tonejs/midi'
import { readFileSync } from 'fs'

async function inspectChannels(filepath: string, name: string) {
  try {
    const buffer = readFileSync(filepath)
    const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)

    console.log('\n' + '='.repeat(60))
    console.log(name)
    console.log('='.repeat(60))

    // Parse with tone.js
    const midi = new Midi(buffer)

    console.log(`Tracks in parsed MIDI: ${midi.tracks.length}`)

    // Group notes by channel if they exist in the raw data
    const notesByChannel = new Map<number, any[]>()

    midi.tracks.forEach((track, i) => {
      console.log(`\nTrack ${i}: "${track.name}" (channel ${track.channel})`)
      console.log(`  Total notes: ${track.notes.length}`)

      // See if notes have different channels
      const channels = new Set(track.notes.map((n: any) => n.channel))
      if (channels.size > 1) {
        console.log(`  Note: This track has notes on multiple channels: ${Array.from(channels).join(', ')}`)
      }

      track.notes.forEach(note => {
        const ch = (note as any).channel || track.channel
        if (!notesByChannel.has(ch)) {
          notesByChannel.set(ch, [])
        }
        notesByChannel.get(ch)!.push(note)
      })
    })

    console.log('\n--- Notes grouped by channel ---')
    for (const [channel, notes] of notesByChannel.entries()) {
      const midiNotes = notes.map((n: any) => n.midi)
      const avg = midiNotes.reduce((a, b) => a + b, 0) / midiNotes.length
      console.log(`Channel ${channel}: ${notes.length} notes, avg MIDI: ${avg.toFixed(2)}`)
    }

    // Try to look at the raw binary to see track chunks
    const view = new DataView(arrayBuffer)
    let offset = 0
    const chunks: any[] = []

    while (offset < view.byteLength - 8) {
      const chunkType = String.fromCharCode(
        view.getUint8(offset),
        view.getUint8(offset + 1),
        view.getUint8(offset + 2),
        view.getUint8(offset + 3)
      )
      const chunkLength = view.getUint32(offset + 4)

      if (chunkType === 'MTrk') {
        chunks.push({ type: chunkType, offset, length: chunkLength })
      }

      offset += 8 + chunkLength

      if (!['MThd', 'MTrk'].includes(chunkType)) {
        break
      }
    }

    console.log(`\n--- Raw MIDI track chunks (MTrk) ---`)
    console.log(`Found ${chunks.length} MTrk chunks in the file`)

  } catch (e) {
    console.error(`Error inspecting ${name}:`, e)
  }
}

await inspectChannels(
  '/Users/chris/Documents/git/sightread/public/music/songs/clair-de-lune.mid',
  'Clair de Lune (Original)'
)
await inspectChannels(
  '/Users/chris/Documents/git/sightread/public/music/songs/clair-de-lune-3.mid',
  'Clair de Lune 3'
)
await inspectChannels(
  '/Users/chris/Documents/git/sightread/public/music/songs/clair-de-lune-4.mid',
  'Clair de Lune 4'
)
