import { Image } from 'expo-image';
import { Platform, StyleSheet } from 'react-native';

import { HelloWave } from '@/components/hello-wave';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { fetchGroups } from '@/scripts/chatApi'
import { Link, useRouter } from 'expo-router';

import { View, Text, Pressable, TextInput, FlatList} from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';

export type Group = {
  id: number;
  name: string;
  isPrivate: boolean;
};

export type User = {
  id: number;
  birthdate: string;
  firstname: string;
  lastname: string;
  username: string;
};

export default function HomeScreen() {
  const [chats, setChats] = useState<Group[]>([])

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchGroups();
        setChats(data);
      } catch (err) {
        console.log(err); 
      }
    }

    load();
  }, []);

  const router = useRouter();
 
  return (
    <SafeAreaView style={styles.container}>

      {/* HEADER OBEN */}
      <View style={styles.topHeader}>
        
        {/* Linker Button */}
        <Pressable style={styles.rightButtons}>
          <Image 
              source={require("../../assets/images/newGroupIcon.png")}
              style={styles.icons}
            />
        </Pressable>

        {/* Rechter Bereich mit 2 Buttons */}
        <View style={styles.rightButtons}>
          <Pressable>
            <Image 
              source={require("../../assets/images/addFriendIcon.png")}
              style={styles.icons}
            />
          </Pressable>

          <Pressable>
            <Image 
              source={require("../../assets/images/newGroupIcon.png")}
              style={styles.icons}
            />
          </Pressable>
        </View>
      </View>

      {/* UNTERER HEADER: "Chats" */}
      <View style={styles.sectionHeader}>
        <ThemedText style={styles.sectionTitle}>Chats</ThemedText>
      </View>

      {/* SEARCH BAR */}
      <View style={styles.searchContainer}>
        <TextInput 
          placeholder="Search"
          style={styles.searchInput}
        />
      </View>

      {/* CHAT LISTE */}
      <FlatList
        data={chats}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Pressable 
            onPress={() => router.push({ pathname: `/chat/${item.id}` as any, params: { groupName: item.name } })}
            style={styles.chatItem}
          >
            <View style={styles.avatar} />
            <View>
              <ThemedText>{item.name}</ThemedText>
              <ThemedText style={styles.lastSendMessage}>Letzte Nachricht</ThemedText>
            </View>
          </Pressable>
        )}
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0D0D0D"
  },

  // HEADER OBEN
  topHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 16,
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 20,
  },
  rightButtons: {
    flexDirection: "row",
    gap: 16,
  },

  // "Chats" Header
  sectionHeader: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 28,
    lineHeight: 30,
    fontWeight: "bold",
  },

  // Searchbar
  searchContainer: {
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  searchInput: {
    padding: 8,
    borderWidth: 0,
    borderRadius: 10,
    backgroundColor: "#1A1A1A",
  },

  // Chatliste
  chatItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderColor: "#2c2c2c71",
    backgroundColor: "#0D0D0D",
    flexDirection: "row",
    alignItems: "center",
  },

  icons: {
    height: 25,
    width: 25,
  },

  avatar: {
  width: 48,
  height: 48,
  borderRadius: 24, // macht es rund
  backgroundColor: "#791baf", // dunkles Grau als Platzhalter
  marginRight: 12,
},

  lastSendMessage: {
    color: "#4e4e4e71",
    fontSize: 16,
  }
});
