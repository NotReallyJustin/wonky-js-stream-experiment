import express from 'express';
import { pipeline, Transform } from 'stream';

const app = express();
const port = 8000;

const butters = [
    "Who's the boy that can laugh at a storm cloud?",
    "Turn a frown into a smile for free?",
    "Who's the kid with a heart full of magic?",
    "Everyone knows it's Butters!",
    "Who's the boy with eyes full of wonder?",
    "Who thinks being yourself is the best thing to be?",
    "Who's that rascal with the tweezers in his pocket?",
    "Everyone knows it's Butters!"
];

// Testing a duplex stream that will read the stream, "transform it", and send it back
// Also testing creating custom transforms
class AStreamOfButter extends Transform {

    constructor(butterSongPhrases) {
        super();
        this.butterSongPhrases = butterSongPhrases;
        this.i = -1;
    }

    // Lowkey this might just be how we're going to create "custom" crypto_util stuff. Looks shoddy but it'll work.
    _transform(chunk, encoding, callback) {
        this.i++;
        callback(null, `${this.butterSongPhrases[this.i % this.butterSongPhrases.length]}\n`);
    }

}

const iGotSomeApples = (butterSongPhrases) => new AStreamOfButter(butterSongPhrases);

// Transform!
app.post('/', (req, res) => {
    res.header("lululu", "That's me!");

    pipeline(
        req,
        iGotSomeApples(butters),
        res,
        (err) => {
            console.error(err)
            res.status(404).end();
        }
    )
});

app.listen(port, () => {
    console.log(`Dummy app is listening on port ${port}!`);
});