import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchData, BASE_URL } from './chatApi.js'

const BASE_URL_FRIENDS = `${BASE_URL}/friendship`

export async function fetchIncomingFriendRequests() {

    const user_id = await AsyncStorage.getItem("uid");

    if (!user_id){
        console.log("No user id is set");
        return;
    }

    const url = `${BASE_URL_FRIENDS}/requests?id=${user_id}`;

    const requests = await fetchData(url, 'GET', null);

    return requests;
}

export async function sendFriendRequest(targetUserId) {

    const user_id = await AsyncStorage.getItem("uid");

    if (!user_id){
        console.log("No user id is set");
        return;
    }

    const url = `${BASE_URL_FRIENDS}/request/to?sender=${user_id}&receiver=${targetUserId}`;

    const request = await fetchData(url, 'POST', null);
}

export async function handleRequestReply(request_id, reply) {
    
    const url = `${BASE_URL_FRIENDS}/request/reply?id=${request_id}&reply=${reply}`;

    const response = await fetchData(url, 'POST', null);

    if (!(response === "Friendship request accepted")){
        return false;
    }

    return true;
}