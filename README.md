Hey!!!

Meet... 

█▀▀ █▀█ █ █▀▀ ▄▀█
██▄ █▀▄ █ █▄▄ █▀█  --> a talking chatbot with photo animation

                       created with GPT Api and D-ID


This is a proof of concept, not cost efficient at the moment. 
But it sure is pretty damn cool.

Next steps:

Text-to-Speech enabled for input (Google is much better than Microsoft)
Simple clear/mute/stop functionality
<!-- Front end hard-coded .env for security -->




# Personalities

It's possible to add various "personalities"
with prompts like:

"you are a X type of person who is like X, respond as such always.."

- Use different images/voices for each personality. 









# Streaming Live Demo by D-ID

## Initial Setup:
* (install express) open a terminal in the folder and run  - npm install express
* (add your api key) edit the `api.json` inside the uncompressed folder and replace the emoji with your key


## Start the demo:
* (bring up the app) in the folder (ctr left click on folder through finder) open the terminal run node app.js 
* You should see this message - server started on port localhost:3000
* (open the app) in the browser add localhost:3000
* (connect) press connect you should see the connection ready 
* (stream) press the start button to start streaming

## App:
![app](./app.png)
