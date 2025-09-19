
const postData = async (url, data) => {
  
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

     if (!res.ok) {

      throw await res.json();
    }
    const jsonData = await res.json();
    return jsonData
};


export default postData