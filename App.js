import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("all"); // all | active | completed

  
  useEffect(() => {
    const loadTasks = async () => {
      const stored = await AsyncStorage.getItem("tasks");
      if (stored) setTasks(JSON.parse(stored));
    };
    loadTasks();
  }, []);

  
  useEffect(() => {
    AsyncStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    if (!text.trim()) return; 
    const newTask = {
      id: Date.now().toString(),
      text: text.trim(),
      completed: false,
    };
    setTasks([...tasks, newTask]);
    setText("");
  };

  const toggleTask = (id) => {
    setTasks(
      tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      )
    );
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  const filteredTasks = tasks.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
      <View style={{ marginTop: 40 }}>
      <Text style={styles.title}>📝 To-Do App</Text>

      {/* Input */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Nueva tarea..."
          value={text}
          onChangeText={setText}
          onSubmitEditing={addTask}
        />
        <TouchableOpacity style={styles.addBtn} onPress={addTask}>
          <Text style={styles.addText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Contador */}
      <Text style={styles.counter}>
        Total: {tasks.length} | Completadas: {completedCount}
      </Text>

      {/* Filtros */}
      <View style={styles.filters}>
        {["all", "active", "completed"].map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={[
              styles.filterBtn,
              filter === f && styles.filterActive,
            ]}
          >
            <Text>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Lista */}
      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => toggleTask(item.id)}
            onLongPress={() => deleteTask(item.id)}
            style={styles.taskRow}
          >
            <Text
              style={[
                styles.taskText,
                item.completed && styles.completed,
              ]}
            >
              {item.text}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f5f5f5" },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 10 },
  inputRow: { flexDirection: "row", marginBottom: 10 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 10,
  },
  addBtn: {
    marginLeft: 8,
    backgroundColor: "#007AFF",
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: "center",
  },
  addText: { color: "#fff", fontSize: 20 },
  counter: { marginBottom: 10 },
  filters: { flexDirection: "row", marginBottom: 10 },
  filterBtn: {
    marginRight: 8,
    padding: 6,
    borderRadius: 6,
    backgroundColor: "#ddd",
  },
  filterActive: { backgroundColor: "#bbb" },
  taskRow: {
    padding: 12,
    backgroundColor: "#fff",
    borderRadius: 8,
    marginBottom: 6,
  },
  taskText: { fontSize: 16 },
  completed: { textDecorationLine: "line-through", color: "gray" },
});
