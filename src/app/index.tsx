
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';

import {
  addExpense,
  deleteExpense,
  Expense,
  getFilteredExpenses,
  getFilteredTotal,
  updateExpense,
} from '../db/database';

const CATEGORIES = ['Food', 'Transport', 'Bills', 'Other'];
const FILTER_OPTIONS = ['All', ...CATEGORIES];

export default function ExpenseTrackerScreen() {
  const db = useSQLiteContext();

  // Expense list and summary
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [total, setTotal] = useState(0);

  // Form state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');

  // Search and filter state
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Load expenses and total from SQLite
  const loadData = useCallback(async () => {
    try {
      const data = await getFilteredExpenses(
        db,
        selectedFilter,
        searchQuery
      );

      const sum = await getFilteredTotal(
        db,
        selectedFilter,
        searchQuery
      );

      setExpenses(data);
      setTotal(sum);
    } catch (error) {
      console.error('Error loading expenses:', error);
      Alert.alert('Database Error', 'Could not load expenses.');
    }
  }, [db, selectedFilter, searchQuery]);

  // Reload when search or category changes
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Reset form
  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setAmount('');
    setCategory('Food');
  };

  // Add or update an expense
  const handleSave = async () => {
    const trimmedTitle = title.trim();
    const parsedAmount = Number(amount);

    if (
      trimmedTitle.length === 0 ||
      amount.trim() === '' ||
      !Number.isFinite(parsedAmount) ||
      parsedAmount <= 0
    ) {
      Alert.alert(
        'Invalid Input',
        'Please enter a valid expense title and an amount greater than zero.'
      );
      return;
    }

    try {
      if (editingId !== null) {
        await updateExpense(
          db,
          editingId,
          trimmedTitle,
          parsedAmount,
          category
        );
      } else {
        await addExpense(
          db,
          trimmedTitle,
          parsedAmount,
          category
        );
      }

      resetForm();
      await loadData();
    } catch (error) {
      console.error('Error saving expense:', error);
      Alert.alert('Error', 'Could not save the expense.');
    }
  };

  // Fill form when an expense card is tapped
  const handleStartEdit = (item: Expense) => {
    setEditingId(item.id);
    setTitle(item.title);
    setAmount(item.amount.toString());
    setCategory(item.category);
  };

  // Delete an expense after confirmation
  const handleDelete = (id: number) => {
    Alert.alert(
      'Delete Expense',
      'Are you sure you want to delete this expense?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteExpense(db, id);

              if (editingId === id) {
                resetForm();
              }

              await loadData();
            } catch (error) {
              console.error('Error deleting expense:', error);
              Alert.alert('Error', 'Could not delete the expense.');
            }
          },
        },
      ]
    );
  };

  // Header contains summary, form, search and filters
  const ListHeader = (
    <View>
      {/* Total summary */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>
          {selectedFilter === 'All'
            ? 'Total Spent'
            : `${selectedFilter} Total`}
        </Text>

        <Text style={styles.summaryAmount}>
          Rs. {total.toFixed(2)}
        </Text>
      </View>

      {/* Add / Edit form */}
      <View style={styles.form}>
        <Text style={styles.sectionTitle}>
          {editingId !== null ? 'Edit Expense' : 'New Expense'}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Expense title (Lunch)"
          value={title}
          onChangeText={setTitle}
          maxLength={100}
        />

        <TextInput
          style={styles.input}
          placeholder="Amount (450)"
          keyboardType="decimal-pad"
          value={amount}
          onChangeText={setAmount}
        />

        {/* Category selection */}
        <View style={styles.categoryRow}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.chip,
                category === cat && styles.chipActive,
              ]}
              onPress={() => setCategory(cat)}
            >
              <Text
                style={[
                  styles.chipText,
                  category === cat && styles.chipTextActive,
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Form buttons */}
        <View style={styles.formButtonRow}>
          <TouchableOpacity
            style={[
              styles.addButton,
              editingId !== null && styles.updateButton,
            ]}
            onPress={handleSave}
          >
            <Text style={styles.addButtonText}>
              {editingId !== null
                ? 'Update Expense'
                : '+ Add Expense'}
            </Text>
          </TouchableOpacity>

          {editingId !== null && (
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={resetForm}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Search bar */}
      <TextInput
        style={styles.searchInput}
        placeholder="Search expenses by title..."
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      {/* Category filter */}
      <View style={styles.filterContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {FILTER_OPTIONS.map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterChip,
                selectedFilter === filter &&
                  styles.filterChipActive,
              ]}
              onPress={() => setSelectedFilter(filter)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedFilter === filter &&
                    styles.filterChipTextActive,
                ]}
              >
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <Text style={styles.listHeading}>Your Expenses</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topBar}>
          <Text style={styles.appTitle}>Expense Tracker</Text>
        </View>

        <FlatList
          data={expenses}
          keyExtractor={(item) => item.id.toString()}
          ListHeaderComponent={ListHeader}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              No matching expenses found.
            </Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.card,
                editingId === item.id && styles.cardEditing,
              ]}
              onPress={() => handleStartEdit(item)}
              activeOpacity={0.75}
            >
              <View style={styles.cardLeft}>
                <Text style={styles.cardTitle}>
                  {item.title}
                </Text>

                <Text style={styles.cardMeta}>
                  {item.category} • {item.date}
                </Text>
              </View>

              <View style={styles.cardRight}>
                <Text style={styles.cardAmount}>
                  Rs. {Number(item.amount).toFixed(2)}
                </Text>

                <TouchableOpacity
                  onPress={() => handleDelete(item.id)}
                  style={styles.deleteButton}
                >
                  <Text style={styles.deleteText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          )}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  safeArea: {
    flex: 1,
    backgroundColor: '#F4F5F9',
  },

  topBar: {
    height: 55,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },

  appTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#202B40',
  },

  listContent: {
    padding: 12,
    paddingBottom: 30,
  },

  summaryCard: {
    backgroundColor: '#202B40',
    padding: 18,
    borderRadius: 12,
    marginBottom: 16,
  },

  summaryLabel: {
    color: '#BFC9D9',
    fontSize: 13,
    marginBottom: 5,
  },

  summaryAmount: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
  },

  form: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#202B40',
    marginBottom: 10,
  },

  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 8,
    color: '#202B40',
  },

  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginVertical: 7,
  },

  chip: {
    backgroundColor: '#E9EDF3',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },

  chipActive: {
    backgroundColor: '#2864E8',
  },

  chipText: {
    color: '#596579',
    fontSize: 12,
  },

  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  formButtonRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 5,
  },

  addButton: {
    flex: 1,
    backgroundColor: '#2864E8',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },

  updateButton: {
    backgroundColor: '#07966D',
  },

  addButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },

  cancelButton: {
    backgroundColor: '#E9EDF3',
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderRadius: 8,
  },

  cancelButtonText: {
    color: '#344054',
    fontWeight: '600',
  },

  searchInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 9,
    padding: 12,
    fontSize: 14,
    marginBottom: 10,
    color: '#202B40',
  },

  filterContainer: {
    marginBottom: 12,
  },

  filterChip: {
    backgroundColor: '#E9EDF3',
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
    marginRight: 7,
  },

  filterChipActive: {
    backgroundColor: '#202B40',
  },

  filterChipText: {
    color: '#596579',
    fontSize: 12,
  },

  filterChipTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  listHeading: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#202B40',
    marginBottom: 8,
  },

  emptyText: {
    textAlign: 'center',
    color: '#8A93A3',
    fontSize: 13,
    marginTop: 20,
  },

  card: {
    backgroundColor: '#FFFFFF',
    padding: 13,
    borderRadius: 10,
    marginBottom: 9,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EDF0F4',
  },

  cardEditing: {
    borderColor: '#07966D',
    backgroundColor: '#F0FBF7',
  },

  cardLeft: {
    flex: 1,
    paddingRight: 8,
  },

  cardTitle: {
    color: '#202B40',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  cardMeta: {
    color: '#8A93A3',
    fontSize: 11,
  },

  cardRight: {
    alignItems: 'flex-end',
  },

  cardAmount: {
    color: '#202B40',
    fontSize: 13,
    fontWeight: 'bold',
  },

  deleteButton: {
    marginTop: 7,
    paddingVertical: 3,
    paddingHorizontal: 5,
  },

  deleteText: {
    color: '#E05252',
    fontSize: 11,
  },
});
