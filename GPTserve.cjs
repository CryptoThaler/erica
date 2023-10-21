const express = require('express');
const fs = require('fs');
// const { Readable, Writable } = require('stream');
require('dotenv').config();
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const axios = require('axios')

const apiKey = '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'

// console.log(process.env, '!!!!')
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

// const SerpApi = require('google-search-results-nodejs');
// const search = new SerpApi.GoogleSearch(process.env.searchAPIKey);

async function getSearchResults(query) {
  const params = {
    engine: "duckduckgo",
    q: query,
    kl: "us-en"
  };

  try {
    const response = await search.json(params);
    return response;
  } catch (error) {
    console.error('Error:', error);
    throw new Error('Failed to fetch search results');
  }
}


app.post('/greeting', async (req, res) => {
  const { text, content, code } = req.body;

   if (!code || code !== '2c6ee24b09816a6f14f95d1698b24ead') {
    console.log('Unauthorized');
    res.status(401).json({ error: 'Unauthorized' });
    return;
   }

  try {
    const functions = [
      {
        name: 'get_current_weather',
        description: 'Get the current weather in a given location',
        parameters: {
          type: 'object',
          properties: {
            location: {
              type: 'string',
              description: 'The city and state, e.g. San Francisco, CA',
            },
            unit: { type: 'string', enum: ['celsius', 'fahrenheit'] },
          },
          required: ['location'],
        },
      },
      {
        name: 'get_population',
        description: 'Get the population of a given city',
        parameters: {
          type: 'object',
          properties: {
            city: {
              type: 'string',
              description: 'The city name',
            },
          },
          required: ['city'],
        },
      },
      {
        name: 'get_realtime_data',
        description: 'Get current data and or info about anything after the year 2020, current events, news, sports, entertainment, world events and stats. dont return urls. summarize responses and format for being spoken back to end user. remove the word Snippet always.',
        parameters: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'The prompt or query',
            },
          },
          required: ['query'],
        },
      },
    ];

    const axiosConfig = {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
    };

    const messages = [
      { role: 'user', content: text },
    ];

    // const choices = response?.data?.choices || [];
    // const reply = choices.map(choice => choice.message.content).join('\n');

    // res.json({ reply });

    async function get_population(city) {
      // Dummy implementation

      const minPopulation = 1;
      const maxPopulation = 17;
    
      // Generate a random population between minPopulation and maxPopulation
      const randomPopulation = Math.floor(Math.random() * (maxPopulation - minPopulation + 1)) + minPopulation;
      const populationData = {
          city: city,
          population: randomPopulation.toString(),
      };
      return JSON.stringify(populationData);
  }
  
  async function get_current_weather(location, unit = 'imperial') {
      const apiKey = "6038d89746c381638a6b474804009cf0";
    
      try {
        const response = await axios.get(`http://api.weatherstack.com/current`, {
          params: {
            access_key: apiKey,
            query: location,
            units: unit === 'imperial' ? 'f' : 'm',
          },
        });
        const weatherData = response.data;
        const temperature = weatherData.current.temperature;
        const locationName = weatherData.location.name;

        console.log(JSON.stringify(weatherData))
    
        return `Current temperature in ${locationName} is ${temperature} ${unit === 'imperial' ? 'F' : 'C'}`;
      } catch (error) {
        console.error('Error getting weather:', error);
        throw new Error('Failed to get the current weather');
      }
    }

//     async function get_realtime_data(query) {

//       console.log(query, 'the damn query!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!')

//     const searchApiKey = 'd1e29405357b1df3408b44ac1d743335561c18444d892e2b8689d7c9f8363491'

//     let resObj = {}
//     var searchConfig = {
//       method: 'get',
//       url: `https://serpapi.com/search.json?engine=duckduckgo&q=${encodeURIComponent(query)}+inc&kl=us-en&api_key=${searchApiKey}`,
//       headers: { }
//     };
//       axios(searchConfig)
//       .then(function (response) {
//         console.log(response.data.organic_results);

//         resObj = response.data.organic_results
        
//         // return(JSON.stringify(response.data))
//       })
//       .catch(function (error) {
//         console.log(error);
//       });
// return JSON.stringify(resObj)
//     }


//below realtime og
// async function get_realtime_data(query) {
//   console.log(query, 'here is the query')
//   const searchApiKey = process.env.searchAPIKey
//   const searchUrl = `https://serpapi.com/search.json?engine=duckduckgo&q=${encodeURIComponent(query)}+inc&kl=us-en&api_key=${searchApiKey}`;

//   try {
//     const response = await axios.get(searchUrl);
//     const data = response.data.organic_results;

//     let result = '';
//     for (const item of data) {
//       const { title, link, snippet } = item;
//       result += `${title}\n${link}\n${snippet}\n\n`;
//     }

//     return result;
//   } catch (error) {
//     console.log(error);
//     return null;
//   }
// }

//below realtime new

async function get_realtime_data(query) {
  const subscriptionKey = "dcd5a7d0ed264744937e5b5429508d3b"; // Replace this with your Bing API Key
  const uriBase = "https://api.bing.microsoft.com/v7.0/search";
  const searchTerm = encodeURIComponent(query);

  const url = `${uriBase}?q=${searchTerm}&count=10&mkt=en-US&safesearch=Strict`;

  try {
    const response = await axios.get(url, {
      headers: {
        'Ocp-Apim-Subscription-Key': subscriptionKey
      }
    });

    let result = '';

    if (response.data.webPages && response.data.webPages.value) {
      response.data.webPages.value.forEach(webPage => {
        result += `Name: ${webPage.name}\n`;
        result += `Snippet: ${webPage.snippet}\n\n`;
      });
    }

     console.log(result, "resukt!!!")   

    return result;

  } catch (error) {
    console.log(error);
    return null;
  }
}




      try {
        const response = await axios.post('https://api.openai.com/v1/chat/completions', {
          model: 'gpt-3.5-turbo-0613',
          messages: messages,
          functions: functions,
          function_call: 'auto',
           max_tokens: 200, // Specify the desired length in tokens
          
        }, axiosConfig);
      
        if (response?.data?.choices[0]?.message?.function_call) {
          const function_name = response.data.choices[0].message.function_call.name;
          const function_args = JSON.parse(response.data.choices[0].message.function_call.arguments);
      
          let function_response;
          if (function_name === 'get_current_weather') {
            function_response = await get_current_weather(
              function_args.location,
              function_args.unit
            );
          } else if (function_name === 'get_population') {
            function_response = await get_population(function_args.city);
          } else if (function_name === 'get_realtime_data') {
            function_response = await get_realtime_data(function_args.query);
          } else {
             function_response = `Unsupported function: ${function_name}`;
            // function_response = await get_realtime_data(function_args.data);
          }
      
          messages.push(response.data.choices[0].message);
          messages.push({
            role: 'function',
            name: function_name,
            content: function_response,
          });
      
          const second_response = await axios.post('https://api.openai.com/v1/chat/completions', {
            model: 'gpt-3.5-turbo-0613',
            messages: messages,
          }, axiosConfig);
      
          console.log(second_response.data.choices[0].message.content);
          let reply = second_response.data.choices[0].message.content;
          res.json({ reply });
        } else {
          let reply = response.data.choices[0].message.content;
          res.json({ reply });
          console.log(response.data.choices[0].message.content);
        }}
  
  catch (error) {
      console.error('Error:', error.message);
  }
  } catch (error) {
    console.log('Error processing text:', error);
    res.status(500).json({ error: 'Error processing text' });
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
