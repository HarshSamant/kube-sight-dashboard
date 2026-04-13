const express = require("express");
const cors = require("cors");
const { exec } = require("child_process");

const app = express();

app.use(cors({ origin: "*" }));
app.use(express.json());

// ✅ GET PODS USING kubectl (MOST RELIABLE)
app.get("/pods", (req, res) => {
  exec("kubectl get pods -A -o json", (error, stdout, stderr) => {
    if (error) {
      console.error("❌ Error:", error);
      return res.status(500).json({ error: error.message });
    }

    try {
      const data = JSON.parse(stdout);

      const pods = data.items.map((pod) => ({
        name: pod.metadata.name,
        namespace: pod.metadata.namespace,
        status: pod.status.phase,
        restarts:
          pod.status.containerStatuses?.[0]?.restartCount || 0,
      }));

      res.json(pods);
    } catch (err) {
      console.error("❌ Parse Error:", err);
      res.status(500).json({ error: err.message });
    }
  });
});

// ✅ DELETE POD
app.delete("/pods/:namespace/:name", (req, res) => {
  const { namespace, name } = req.params;

  exec(
    `kubectl delete pod ${name} -n ${namespace}`,
    (error, stdout, stderr) => {
      if (error) {
        console.error("❌ Delete Error:", error);
        return res.status(500).json({ error: error.message });
      }

      res.json({ message: "Pod deleted successfully" });
    }
  );
});

// ✅ PORT
const PORT = 6065;

app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
});
