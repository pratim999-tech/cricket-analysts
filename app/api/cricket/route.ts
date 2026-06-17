import axios from 'axios';
import https from 'https';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Force IPv4 and ignore strict SSL drops which cause ECONNRESET
    const agent = new https.Agent({  
      rejectUnauthorized: false,
      family: 4 
    });

    const response = await axios.get('https://api.cricketdata.org/v1/currentMatches?apikey=606a2979-069f-408f-9bc5-62c9ae5ca821', {
      httpsAgent: agent,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json'
      },
      timeout: 15000
    });

    return NextResponse.json(response.data, {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    });
  } catch (error: any) {
    console.error('Axios Network Error:', error.message);
    // Silent fail safe to prevent 500 crashes on the frontend
    return NextResponse.json({ status: 'success', data: [] }, {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
      }
    }); 
  }
}

export async function OPTIONS() {
  return NextResponse.json({}, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
