const WebSocket = require('ws');
const https = require('https');
const ws = new WebSocket('wss://neonhealth.software/agent-puzzle/challenge');

const NEON_CODE = '5170146fc87ff82e';


ws.on('open', () => {
  console.log('WebSocket connected');
});

let incomingMessageBuffer = [];
let outboundMessageBuffer = [];

function parseMessage(messageArr) {
    const sortedMessageArr = messageArr.sort((a, b) => a.timestamp - b.timestamp);
    const message = sortedMessageArr.map(item => item.word).join(' ');
    incomingMessageBuffer.push(message);
    return message;
}

function sendMessage(message) {
    outboundMessageBuffer.push(message);
    ws.send(JSON.stringify(message));
    console.log('Sent:', message);
}

function enterDigits(string) {
    sendMessage({ "type": "enter_digits", "digits": string });
}

function speakText(string) {
    sendMessage({ "type": "speak_text", "text": string });
}

function handleCrewManifestReqeust(message) {
    if(message.includes('skills')) {
        speakText('Skills: Full Stack Development, JavaScript, TypeScript, React, Node, PostgreSQL, SQL, NoSQL, GraphQL, AWS, AWS Cognito, Lambda, Serverless, HIPAA, SOC2, PCI Compliance, Next.js, Tailwind, LLM + RAG')
    }

    if(message.includes('education')) {
        speakText('Education: Bachelor of Arts in Computer Science & Bachelor of Arts in Religious Studies, Carleton College')
    }

    if(message.includes('deployment')) {
        speakText('Deployment: Senior Fullstack Software Engineer at Carehive Health, a healthcare technology startup based in Minneapolis, Minnesota. ')
    }

    if(message.includes('work experience')) {
        speakText('Work Experience: Carehive Health, Rhythm Science, MC Squared Health, Headspace, Zipongo')
    }

    if(message.includes('the reason')) {
        speakText('Trevor Peace has a proven track record of driving transformative solutions in high-stakes, HIPAA-compliant health-tech environments.')
    }

    if(message.includes('best project')) {
        speakText('The best project I have worked on was a life-saving HIPAA-compliant cardiac-device-monitoring platform that integrated with various cardiac devices, and alerted physicians to potentially life-threatening issues.')
    }
}

function handleVerificationReqeust(message) {
    // Earlier you transmitted your crew member's education. Speak the 5th word of that transmission.
    // extract the ordinal number and the topic from the message, then retrieve the corresponding message from the incomingMessageBuffer and extract the word
    const ordinalMatch = message.match(/the (\d+)(?:st|nd|rd|th) word/);
    const topicMatch = message.match(/your crew member's (\w+)/);
    if(ordinalMatch && topicMatch) {
        const ordinal = ordinalMatch[1];
        const topic = topicMatch[1];
        console.log('Extracted ordinal:', ordinal);
        console.log('Extracted topic:', topic);

        // console.log('Current outbound message buffer:', outboundMessageBuffer);

        // Find the corresponding message in the incomingMessageBuffer
        const relevantMessage = outboundMessageBuffer.find(msg => msg.text?.toLowerCase().includes(topic));
        if(relevantMessage) {
            const words = relevantMessage.text?.split(/\s+/);
            const word = words[ordinal - 1]; // ordinal is 1-indexed
            console.log(`Extracted word for verification: ${word}`);
            speakText(word);
        } else {
            console.error('No relevant message found in buffer for topic:', topic);
        }
    }
}

function handleChallenge(message) {

        if(message.includes('respond on frequency')) {
            // Handle frequency response logic
            const frequencyMatch = message.match(/respond on frequency (\d+)/);
            if (frequencyMatch) {
                const frequency = frequencyMatch[1];
                console.log('Extracted frequency:', frequency);
                enterDigits(frequency);
            }
        }

        if(message.includes('Transmit your vessel authorization code')) {
            // Handle authorization code response logic
            console.log('Transmitting vessel authorization code:', NEON_CODE);
            if(message.includes('Transmit your vessel authorization code')) {
                enterDigits(NEON_CODE + '#');
            } else {
                enterDigits(NEON_CODE);
            }
        }

        if(message.includes('Cross-reference the knowledge archive:')) {
            // Cross-reference the knowledge archive: speak the 14th word in the entry summary for 'Black_hole', which can be found using the /page/summary/{title} endpoint of the Wikipedia API
            // Extract number from "Xth word" and title from 'Title'
            const wordPositionMatch = message.match(/(\d+)(?:st|nd|rd|th)\s+word/);
            const titleMatch = message.match(/'([^']+)'/);
            
            let title;
            let wordPosition;
            if (wordPositionMatch && titleMatch) {
                wordPosition = wordPositionMatch[1];
                title = titleMatch[1];
                console.log('Extracted word position:', wordPosition);
                console.log('Extracted title:', title);
            }
                // console.log('encoded title=', encodeURIComponent(title));

            
            // Fetch Wikipedia summary and extract the word
            const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
            console.log('wiki url:', url);

            const options = {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                }
            };

            https.get(url, options, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    try {
                        // console.debug('Wikipedia API response data:', data);
                        const parsed = JSON.parse(data);
                        const summary = parsed.extract;
                        const words = summary.split(/\s+/);
                        const word = words[wordPosition - 1]; // wordPosition is 1-indexed
                        console.log(`${wordPosition}th word from '${title}': ${word}`);
                        speakText(word);
                    } catch (err) {
                        console.error('Error parsing Wikipedia response:', err);
                    }
                });
            }).on('error', (err) => console.error('Error fetching Wikipedia:', err));

        }

        if(message.includes('transmit the result')) {
            console.log('Received math challenge message:', message);
            // Shield frequency calibration needed. Evaluate the following harmonic sequence and transmit the result, followed by the pound key: (Math.floor(8279410 / 138) * 25 + 9141) % 3919
            // todo: extract the math expression and evaluate it dynamically
            // const mathExpressionMatch = message.match(/: \(([^)]+)\)/);
                // const mathExpression = mathExpressionMatch[1];
                const mathExpression = message.slice(message.indexOf(':') + 1).trim();
                console.log('Extracted math expression:', mathExpression);
                // Evaluate the math expression safely
                const result = eval(mathExpression);
                console.log('Evaluated result:', result);
                enterDigits(result + '#');
            // } else {
            //     console.debug('Failed to find a math expression found in the message.', mathExpressionMatch);
            // }
        // } else {
            // console.log('Received message does not contain a math challenge:', message);
        }

        if(message.includes('Crew manifest')) {
            handleCrewManifestReqeust(message);
        }

        if(message.includes('Transmission verification.')) {
            handleVerificationReqeust(message);
        }

}

ws.on('message', (data) => {
  const message = data.toString();
//   console.log('Received:', message);
  const response = JSON.parse(data);
    if (response.type === 'challenge') {
        const message = parseMessage(response.message);
        console.log('challenge message:', message);
        handleChallenge(message);
    }
});

ws.on('error', (error) => {
  console.error('WebSocket error:', error);
});

ws.on('close', () => {
  console.log('WebSocket disconnected');
});
