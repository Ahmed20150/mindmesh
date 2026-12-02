// /graph — every note as a circle, every link as a line.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApi } from '../api/client.js';
import Header from '../components/Header.jsx';
import GraphView from '../components/GraphView.jsx';

export default function GraphPage() {
  const api = useApi();
  const navigate = useNavigate();
  const [graph, setGraph] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getGraph()
      .then(setGraph)
      .catch((err) => setError(err.message));
  }, [api]);

  let content;
  if (error) content = <p className="error" role="alert">{error}</p>;
  else if (!graph) content = <p className="loading">Loading…</p>;
  else if (graph.nodes.length === 0) {
    content = <p className="empty-state">No notes yet. Create one to see your graph.</p>;
  } else {
    content = (
      <GraphView
        nodes={graph.nodes}
        links={graph.links}
        onNodeClick={(id) => navigate(`/notes/${id}`)}
      />
    );
  }

  return (
    <div className="app">
      <Header />
      <main className="graph-page">{content}</main>
    </div>
  );
}
