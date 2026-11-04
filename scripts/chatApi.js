const BASE_URL = 'http://192.168.178.98:8080';

let chatCache = [];

const username = "max123";
const password = "pass1";

// Base64-Kodierung in JavaScript
const base64Credentials = btoa(`${username}:${password}`);

async function loadUsername() {
    const url = BASE_URL + '/user/me';
}


async function fetchData(url, method, body) {

    const fetchInfo = {
        method: method,
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json, text/plain, */*",
            "Authorization": `Basic ${base64Credentials}`},
        credentials: 'include'
    };

    if (body) {
        fetchInfo.body = JSON.stringify(body);
    }

    const res = await fetch(url, fetchInfo);

    if (!res.ok) {
        const errorText = await res.text(); 
        console.error("Fetch error:", res.status, errorText);
        return null;
    }

    let data = await res.json();

    return data;
}

export async function login(username, password) {

  const url = BASE_URL + '/login';

  const data = await fetchData(url, 'POST', { username, password });

  // Beispiel: Backend gibt { token: "..." } zurück
  //await AsyncStorage.setItem("token", data.token);

  return data;
}


export async function fetchGroups() {
    let url = BASE_URL + '/groups/';

    const groups = await fetchData(url, 'GET', null);
    
    return groups;
}