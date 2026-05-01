
let username = "max123";

let chatCache = [];

async function loadUsername() {
    const url = 'https://messanger-production-9467.up.railway.app/user/me';
}


async function fetchData(url, method, body) {

    const fetchInfo = {
        method: method,
        headers: {"Content-Type": "application/json"},
    }

    if(body) {
        fetchInfo.body = JSON.stringify(body);
    }

    const res = await fetch(url);

    if (!res.ok) {
        const errorText = await res.text(); 
        console.error("Fetch error:", res.status, errorText);
        return null;
    }

    let data = await res.json();

    return data;
}

export async function fetchGroups() {
    let url = 'https://messanger-production-9467.up.railway.app/groups?username=max123';

    const groups = await fetchData(url, 'GET', null);

    groups.forEach(element => {

        if(!chatCache[element.id]) {
            chatCache[element.id] = [];
        }

        chatCache[element.id].push(...element.messages);
    });
    
    return groups;
}