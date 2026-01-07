import * as stream from 'stream';
import * as fs from 'fs';
import { pipeline } from 'stream/promises';
import { Readable } from 'stream';

// ⭐ Example : Running stuff in a stream and pipeline, at the beginning 

// stream.pipeline(
//     fs.createReadStream('input.txt'),
//     async function* (stream_in) {
//         console.log("YIPEE! I AM ONLY RAN ONCE AT THE BEGINNING!");
        
//         for await (const chunk of stream_in) {
//             console.log("Belp")
//             yield chunk;
//         }
//     },
//     fs.createWriteStream('output.txt'),
//     () => {
//         console.log("DONE!");
//     }
// )

// ⭐ Example : Yielding the entire stream at once. Does not work. Since you need to await.

// stream.pipeline(
//     fs.createReadStream('input.txt'),
//     async function* (stream_in) {
//         console.log("YIPEE! I AM ONLY RAN ONCE AT THE BEGINNING!");
        
//         yield stream_in;
//     },
//     fs.createWriteStream('output.txt'),
//     () => {
//         console.log("DONE!");
//     }
// )

// ⭐ Example : Yielding the entire stream at once. Await fails too.
// That's because async gen function must handle chunks, not entire streams.

// stream.pipeline(
//     fs.createReadStream('input.txt'),
//     async function* (stream_in) {
//         console.log("YIPEE! I AM ONLY RAN ONCE AT THE BEGINNING!");

//         yield (await stream_in);
//     },
//     fs.createWriteStream('output.txt'),
//     () => {
//         console.log("DONE!");
//     }
// )

// ⭐ Example: This works!

// const appendText = (text) => async function*(stream) {
//     yield Buffer.from(text);            // Well technically we're reading in octet streams so yk
//     console.log("YIPEE! I AM ONLY RAN ONCE AT THE BEGINNING!");

//     for await (const chunk of stream) {
//         console.log("Belp")
//         yield chunk;
//     }
// }

// stream.pipeline(
//     fs.createReadStream('input.txt'),
//     appendText("YIPEE! I AM ONLY RAN ONCE AT THE BEGINNING!\n"),
//     fs.createWriteStream('output.txt'),
//     () => {
//         console.log("DONE!");
//     }
// )

// ⭐ Example: Maybe pipelines aren't the *most* flexible thing. Pipe normally and handle errors
// Use streamName to prevent errors from repeating while the stream is handling transforms and stuff

// const handleStreamErrorAndTerm = (streamName, stream, allStreamsInChunk) => {
//     stream.on('error', (err) => {

//         // Undefined == probably emitted by ourselves if it's something like writestream, err.source will only appear here if we have time to tag it
//         // If err.source is tagged with another stream, the probably likely happened upstream.
//         if (err.source != undefined && err.source != streamName) {
//             console.log(`Error in stream ${err.source}. Not me tho.`);
//         }
//         else
//         {
//             err.source = streamName;

//             // This was us
//             allStreamsInChunk.forEach(s => {
//                 // Terminate all streams
//                 s.destroy(err);
//             });

//             console.error("Oop we errored");
//         }
//     });
// }

// let x = 0;
// let streamA = fs.createReadStream('input.txt');
// let streamB = new stream.Transform({
//     async transform(chunk, encoding, callback) {
//         x += 1;
        

//         if (x == 3)
//         {
//             callback(new Error("Throwing error on purpose"));
//         }
//         else
//         {
//             console.log("we good")
//         }

//         callback(null, chunk);
//     }  
// });

// let streamC = fs.createWriteStream('output.txt');

// streamA.pipe(streamB).pipe(streamC);
// handleStreamErrorAndTerm("streamA", streamA, [streamA, streamB, streamC]);
// handleStreamErrorAndTerm("streamB", streamB, [streamA, streamB, streamC]);
// handleStreamErrorAndTerm("streamC", streamC, [streamA, streamB, streamC]);

// ⭐ Example: Test to pipe to fetch and all

let readStream = fs.createReadStream("input.txt");
let writeStream = fs.createWriteStream("output.txt");

const appendText = (text) => async function*(stream) {
    for await (const chunk of stream) {
        yield chunk;
    }

    yield Buffer.from(text);            // Well technically we're reading in octet streams so yk
    console.log("YIPEE! I AM ONLY RAN ONCE AT THE END!");
}

const response = await fetch("http://localhost:8000", {
    method: 'POST',
    body: readStream,
    duplex: 'half'
});

pipeline(
    Readable.fromWeb(response.body),
    appendText(response.headers.get("lululu")),
    writeStream
);