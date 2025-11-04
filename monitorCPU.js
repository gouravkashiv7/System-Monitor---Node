import os from "node:os";

export function monitorCPU() {
  let oldCpus = os.cpus();

  setInterval(() => {
    const newCpus = os.cpus();
    const usage = newCpus.map((newCpu, i) => {
      const oldCpu = oldCpus[i];
      const oldTotal = Object.values(oldCpu.times).reduce((a, b) => a + b);
      const newTotal = Object.values(newCpu.times).reduce((a, b) => a + b);
      const idle = newCpu.times.idle - oldCpu.times.idle;
      const total = newTotal - oldTotal;
      const usagePercent =
        total > 0 ? (((total - idle) / total) * 100).toFixed(1) : 0;

      return {
        core: i,
        usage: `${usagePercent}%`,
        model: newCpu.model.substring(0, 20), // Truncate long model names
      };
    });

    console.clear();

    console.log("🎯 COMPREHENSIVE SYSTEM MONITOR");
    console.log("══════════════════════════════════════════════════");

    // Display all system information
    displaySystemSummary();
    displayMemoryInfo();
    displayLoadInfo();
    displayNetworkInfo();

    console.log("\n🚀 CPU USAGE PER CORE:");
    console.table(usage);

    console.log("══════════════════════════════════════════════════");

    oldCpus = newCpus;
  }, 1000);
}

function displaySystemSummary() {
  const uptime = os.uptime();
  const hours = Math.floor(uptime / 3600);
  const minutes = Math.floor((uptime % 3600) / 60);

  console.log(`🖥️  ${os.platform()} ${os.release()} | ${os.arch()}`);
  console.log(`⏰ Uptime: ${hours}h ${minutes}m | Cores: ${os.cpus().length}`);
  console.log(`👤 ${os.userInfo().username}@${os.hostname()}`);
}

function displayMemoryInfo() {
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;
  const usagePercent = ((usedMem / totalMem) * 100).toFixed(1);

  console.log(
    `💾 Memory: ${(usedMem / 1024 / 1024 / 1024).toFixed(1)}GB / ${(
      totalMem /
      1024 /
      1024 /
      1024
    ).toFixed(1)}GB (${usagePercent}%)`
  );
}

function displayLoadInfo() {
  const load = os.loadavg();
  const cpus = os.cpus().length;

  // Calculate load percentages
  const load1Percent = ((load[0] / cpus) * 100).toFixed(1);
  const load5Percent = ((load[1] / cpus) * 100).toFixed(1);
  const load15Percent = ((load[2] / cpus) * 100).toFixed(1);

  // Create table data
  const loadTable = [
    {
      Period: "1-minute",
      "Load Average": load[0].toFixed(2),
      Percentage: `${load1Percent}%`,
      Status: getLoadStatus(load1Percent),
    },
    {
      Period: "5-minute",
      "Load Average": load[1].toFixed(2),
      Percentage: `${load5Percent}%`,
      Status: getLoadStatus(load5Percent),
    },
    {
      Period: "15-minute",
      "Load Average": load[2].toFixed(2),
      Percentage: `${load15Percent}%`,
      Status: getLoadStatus(load15Percent),
    },
  ];

  console.log("📈 SYSTEM LOAD AVERAGES:");
  console.table(loadTable);
}

// Helper function to determine load status
function getLoadStatus(percent) {
  const numPercent = parseFloat(percent);
  if (numPercent < 50) return "🟢 Low";
  if (numPercent < 80) return "🟡 Medium";
  return "🔴 High";
}

function displayNetworkInfo() {
  const interfaces = os.networkInterfaces();
  let hasNetwork = false;

  Object.keys(interfaces).forEach((interfaceName) => {
    interfaces[interfaceName].forEach((inter) => {
      if (inter.family === "IPv4" && !inter.internal) {
        if (!hasNetwork) {
          console.log("🌐 Network:");
          hasNetwork = true;
        }
        console.log(`   ${interfaceName}: ${inter.address}`);
      }
    });
  });
}
