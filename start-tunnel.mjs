import ngrok from '@ngrok/ngrok';

async function startTunnel() {
  try {
    const url = await ngrok.connect({
      addr: 3000,
      host_header: 'localhost:3000'
    });
    console.log(`\n======================================================`);
    console.log(`✅ NGROK TUNNEL READY!`);
    console.log(`🌐 Public URL: ${url}`);
    console.log(`======================================================\n`);
    
    // Keep process alive
    process.stdin.resume();
  } catch (error) {
    console.error("Failed to start ngrok tunnel:", error.message);
    if (error.message.includes('authtoken')) {
      console.error("Please configure your ngrok authtoken first.");
    }
    process.exit(1);
  }
}

startTunnel();
