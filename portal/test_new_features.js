import http from 'http';

function makeRequest(url, options = {}, payload = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(url, options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, data: res.headers['content-type']?.includes('json') ? JSON.parse(data || '{}') : data }));
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function testFeatures() {
  try {
    console.log('--- 1. Testing GET /api/admin/users/student/template ---');
    const tmplRes = await makeRequest('http://localhost:8080/api/admin/users/student/template');
    console.log('TEMPLATE STATUS:', tmplRes.status, 'CONTENT:\n', tmplRes.data);

    console.log('--- 2. Testing GET /api/admin/subjects?department=Computer%20Science&semester=1 ---');
    const subjRes = await makeRequest('http://localhost:8080/api/admin/subjects?department=Computer%20Science&semester=1');
    console.log('SUBJECTS STATUS:', subjRes.status, 'COUNT:', subjRes.data.length, 'FIRST:', subjRes.data[0]);

    console.log('--- 3. Testing GET /api/admin/faculty?department=Computer%20Science ---');
    const facRes = await makeRequest('http://localhost:8080/api/admin/faculty?department=Computer%20Science');
    console.log('FACULTY STATUS:', facRes.status, 'COUNT:', facRes.data.length);

    console.log('--- 4. Testing POST /api/admin/users/student/bulk ---');
    const sampleCsv = `name,email,rollNumber,department,yearOfStudy
Arun Kumar,arunkumar@kce.ac.in,23CS001,Computer Science,2
Deepa R,deepar@kce.ac.in,23CS002,Information Technology,2`;
    
    const bulkRes = await makeRequest('http://localhost:8080/api/admin/users/student/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'text/csv' }
    }, sampleCsv);
    console.log('BULK UPLOAD STATUS:', bulkRes.status, bulkRes.data);

  } catch (err) {
    console.error('Test error:', err);
  }
}

testFeatures();
