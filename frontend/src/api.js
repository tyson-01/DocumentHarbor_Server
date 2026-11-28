const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:5000';

async function request(path, options) {
  const response = await fetch(`${API_BASE}${path}`, options);
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return response;
}

const api = {
  async getProjects(signal) {
    return (await request('/projects', { signal })).json();
  },

  async getResultImages(projectId, signal) {
    return (await request(`/projects/${projectId}/result_images`, { signal })).json();
  },

  async getPredecessorImage(projectId, imageName, signal) {
    return (await request(`/projects/${projectId}/${encodeURIComponent(imageName)}/predecessor_image`, { signal })).json();
  },

  async updateResultImage(projectId, imageName, coordinates) {
    await request(`/projects/${projectId}/${encodeURIComponent(imageName)}/update_result_image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ coordinates }),
    });
  },

  // `version` changes after an edit so the browser fetches the new image
  imageUrl(path, version = 0) {
    return `${API_BASE}/projects/images/${encodeURIComponent(path)}?v=${version}`;
  },
};

export default api;
