## Debugging someone else’s game

The game was already written. My job was to work out why it behaved differently from the rules.

## Following a guess

I traced the game through guesses, hints and reruns. The faults included reversed hints and state that didn’t persist. All six tests pass after the fixes.

## Remembering the previous move

A Streamlit rerun can make a correct-looking line behave incorrectly on the next interaction. Following successive guesses made the state problem visible.

## What I’d try next

I’d cover repeated guesses and restarts with a browser-level regression test.
