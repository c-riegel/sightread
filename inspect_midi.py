#!/usr/bin/env python3
import mido
import sys

def inspect_midi(filepath, name):
    try:
        midi = mido.MidiFile(filepath)
        print(f"\n{'='*60}")
        print(f"{name}")
        print(f"{'='*60}")
        print(f"Type: {midi.type}")
        print(f"Ticks per beat: {midi.ticks_per_beat}")
        print(f"Length: {midi.length:.2f} seconds")
        print(f"Number of tracks: {len(midi.tracks)}")
        print()

        for i, track in enumerate(midi.tracks):
            print(f"Track {i}: {track.name if track.name else '(unnamed)'}")
            print(f"  Messages: {len(track)}")

            # Count note events
            note_ons = sum(1 for msg in track if msg.type == 'note_on' and msg.velocity > 0)
            note_offs = sum(1 for msg in track if msg.type == 'note_off' or (msg.type == 'note_on' and msg.velocity == 0))
            print(f"  Note ons: {note_ons}, Note offs: {note_offs}")

            # Get tempo changes
            tempos = [msg for msg in track if msg.type == 'set_tempo']
            if tempos:
                print(f"  Tempo changes: {len(tempos)}")

            # Get time signature
            time_sigs = [msg for msg in track if msg.type == 'time_signature']
            if time_sigs:
                for ts in time_sigs[:3]:  # Show first 3
                    print(f"  Time signature: {ts.numerator}/{ts.denominator}")

            print()
    except Exception as e:
        print(f"Error inspecting {name}: {e}")

if __name__ == "__main__":
    inspect_midi('/Users/chris/Documents/git/sightread/public/music/songs/clair-de-lune-3.mid', 'Clair de Lune 3')
    inspect_midi('/Users/chris/Documents/git/sightread/public/music/songs/clair-de-lune-4.mid', 'Clair de Lune 4')
