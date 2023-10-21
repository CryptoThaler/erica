const express = require('express');
const fs = require('fs');
// const { Readable, Writable } = require('stream');
require('dotenv').config();
const { v4: uuidv4 } = require('uuid');
const path = require('path');


const myAPIKey = process.env.myAPIKey

// console.log(myAPIKey, 'kee')

const bodyParser = require('body-parser');
const multer = require('multer');
const { Configuration, OpenAIApi } = require('openai'); // Add this import
const cors = require('cors');

const app = express();
app.use(cors({
  origin: '*', // Allow any origin
  methods: ['GET', 'POST'], // Allowed methods
  allowedHeaders: ['Content-Type'], // Allowed headers
}));
app.use(express.json());

// Configure multer for audio file storage
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });


const configuration = new Configuration({
  apiKey: myAPIKey,
});
const openai = new OpenAIApi(configuration);

// app.post('/process-audio', upload.single('audio'), async (req, res) => {
//   console.log('ello');

//   console.log(req.body, req.file, '!!!!!!!!!!!!!!')
//   try {

//     // Send the text to the OpenAI API
//     const openaiResponse = await openai.createCompletion({
//       model: 'text-davinci-002',
//       prompt: 'a short robert frost poem about anime',
//       max_tokens: 2000,
//       n: 1,
//       stop: null,
//       temperature: 0.5,
//     });

//     const reply = openaiResponse.data.choices[0].text.trim();

//     console.log(openaiResponse.data.choices[0].text.trim(), 'reply');

//     // Send only the text reply to the frontend
//     res.send(reply);
//   } catch (error) {
//     console.error('Error processing audio:', error);
//     res.status(500).send('Error processing audio');
//   }
// });


// app.post('/process-audio1', upload.single('audio'), async (req, res) => {
//   try {
//     const text = req.body.text;
//     console.log('Text:', text);

//     // Send the text to the OpenAI API
//     const openaiResponse = await openai.createCompletion({
//       model: 'text-davinci-002',
//       prompt: text,
//       max_tokens: 2000,
//       n: 1,
//       stop: null,
//       temperature: 0.5,
//     });

//     const reply = openaiResponse.data.choices[0].text.trim();

//     console.log(openaiResponse.data.choices[0].text.trim(), 'reply');

//     // Send the response back to the client
//     res.send(reply);
//   } catch (error) {
//     console.error('Error processing text:', error);
//     res.status(500).send('Error processing text');
//   }
// });


app.post('/greeting', async (req, res) => {
  const { text, content, code } = req.body;

  console.log(text, content)

  if(!code.length || code !==process.env.theCode){console.log('unauthorized');  res.send('unauthorized'); return}

  try {
    const openaiResponse = await openai.createCompletion({
      model: 'text-davinci-003',
      prompt: text,
      max_tokens: 1000,
      n: 1,
      stop: null,
      temperature: 0.5,
    });
    

    const reply = openaiResponse.data.choices[0].text.trim();

    res.json(reply);
  } catch (error) {
    console.log('Error processing text:', error)
    res.status(500).send('Error processing text');
  }
});

app.post('/saveFile', async (req, res) => {
  const { text, content, code } = req.body;
  console.log(text, content, code)

  if(!code.length || code !==process.env.theCode){res.send('unauthorized'); return}

  let fileName;
  const cwd = process.cwd(); // get current working directory

  if (text.length) {
    fileName = path.join(cwd, `/savedConvos/${text}.txt`);
  } else {
    fileName = path.join(cwd, `/savedConvos/${uuidv4()}.txt`);
  }

  if (fileName.length && content.length) {

 if (fs.existsSync(fileName)){
  fileName = path.join(cwd, `/savedConvos/${uuidv4()}.txt`);
 }

    fs.writeFile(fileName, content, (err) => {
      if (err) throw err;
      console.log('File saved!');
      res.sendStatus(200);
    });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
