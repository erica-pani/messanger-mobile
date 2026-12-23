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

export async function fetchFriends() {
    
    const uid = await AsyncStorage.getItem('uid');

    if (!uid){
        console.log("No user id is set");
        return;
    }

    const url = `${BASE_URL_FRIENDS}/friends?id=${uid}`;

    const friends = await fetchData(url, 'GET', null);

    return friends;
}

export async function createGroup(name, member_uids) {
    
    if (member_uids || name){
        console.log("keine uids von membern");
        return;
    }

    const url = `${BASE_URL}/groups/create`;

    const group = {
        name: name,
        userIds: member_uids
    };

    const ret_group = await fetchData(url, 'POST', group);

    return ret_group;
}