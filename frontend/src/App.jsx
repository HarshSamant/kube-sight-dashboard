import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [pods, setPods] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("");

  const fetchPods = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:6065/pods");
      setPods(res.data);
    } catch (err) {
      console.error("Error fetching pods:", err);
    } finally {
      setLoading(false);
    }
  };

  const deletePod = async (namespace, name) => {
    try {
      await axios.delete(
        `http://localhost:6065/pods/${namespace}/${name}`
      );
      fetchPods();
    } catch (err) {
      console.error("Error deleting pod:", err);
    }
  };

  // ✅ Auto refresh every 5 sec
  useEffect(() => {
    fetchPods();

    const interval = setInterval(() => {
      fetchPods();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="container">
      <h1>🚀 KubeSight Dashboard</h1>

      {/* 🔍 Filter Input */}
      <input
        placeholder="Filter by namespace..."
        onChange={(e) => setFilter(e.target.value)}
        className="filter"
      />

      <button className="refresh" onClick={fetchPods}>
        🔄 Refresh
      </button>

      {loading ? (
        <p>Loading pods...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Namespace</th>
              <th>Status</th>
              <th>Restarts</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {pods
              .filter((pod) =>
                pod.namespace
                  .toLowerCase()
                  .includes(filter.toLowerCase())
              )
              .map((pod, index) => (
                <tr key={index}>
                  <td>{pod.name}</td>
                  <td>{pod.namespace}</td>
                  <td className={pod.status.toLowerCase()}>
                    {pod.status}
                  </td>
                  <td>{pod.restarts}</td>
                  <td>
                    <button
                      className="delete"
                      onClick={() =>
                        deletePod(pod.namespace, pod.name)
                      }
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default App;
