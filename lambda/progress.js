exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch (err) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Invalid JSON body' }),
    };
  }

  const draftId = `draft-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;

  // In a real application, you'd save this to a database
  // For now, we'll just return the draft ID
  console.log('Draft saved:', draftId, payload);

  return {
    statusCode: 200,
    body: JSON.stringify({ draftId }),
  };
};