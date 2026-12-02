import { API_URL } from '../config/api';
import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';

// ==================== COULEURS DA ====================
const COLORS = {
  primary: '#4376ab',
  primaryDark: '#357abd',
  primaryDarker: '#00224e',
  warning: '#fe9b44',
  warningDark: '#e18009',
  
  success: '#34C759',
  error: '#FF3B30',
  
  white: '#ffffff',
  background: '#f5f7fa',
  cardBg: '#ffffff',
  
  textDark: '#1a1a2e',
  textMuted: '#666666',
  textLight: '#8E8E93',
  
  border: '#E5E5EA',
  unreadBg: '#EBF4FF',
};

// Hauteur fixe pour optimisation getItemLayout
const MESSAGE_ITEM_HEIGHT = 88;

// ==================== COMPOSANT MESSAGE ITEM (MEMOIZED) ====================
const MessageItem = memo(({ item, onPress }) => {
  const isUnread = item.nonLu > 0;

  return (
    <TouchableOpacity
      style={[styles.messageCard, isUnread && styles.messageCardUnread]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Avatar avec indicateur */}
      <View style={styles.avatarContainer}>
        <Image
          source={
            item.PP
              ? { uri: `${API_URL}/PhotoProfil/${item.PP}` }
              : { uri: `${API_URL}/PhotoProfil/user.png` }
          }
          style={styles.avatar}
        />
        {isUnread && (
          <View style={styles.onlineIndicator}>
            <View style={styles.onlineIndicatorInner} />
          </View>
        )}
      </View>

      {/* Contenu du message */}
      <View style={styles.messageContent}>
        <View style={styles.messageHeader}>
          <Text style={[styles.userName, isUnread && styles.userNameUnread]} numberOfLines={1}>
            {item.nomUtilisateur}
          </Text>
          <Text style={[styles.messageTime, isUnread && styles.messageTimeUnread]}>
            {item.formattedDate}
          </Text>
        </View>

        <View style={styles.messagePreview}>
          <Text
            style={[styles.lastMessage, isUnread && styles.lastMessageUnread]}
            numberOfLines={2}
          >
            {item.dernierMessage}
          </Text>
          
          {isUnread && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadCount}>
                {item.nonLu > 99 ? '99+' : item.nonLu}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Chevron */}
      <View style={styles.chevronContainer}>
        <Ionicons name="chevron-forward" size={18} color={COLORS.textLight} />
      </View>
    </TouchableOpacity>
  );
}, (prevProps, nextProps) => {
  // Custom comparison pour éviter les re-renders inutiles
  return (
    prevProps.item.id === nextProps.item.id &&
    prevProps.item.nonLu === nextProps.item.nonLu &&
    prevProps.item.dernierMessage === nextProps.item.dernierMessage &&
    prevProps.item.formattedDate === nextProps.item.formattedDate
  );
});

// ==================== COMPOSANT HEADER (MEMOIZED) ====================
const SectionHeader = memo(({ messageCount, unreadCount }) => (
  <View style={styles.sectionHeader}>
    <View style={styles.headerLeft}>
      <View style={styles.headerIconContainer}>
        <Ionicons name="chatbubbles" size={22} color={COLORS.primary} />
      </View>
      <View>
        <Text style={styles.headerTitle}>Messages</Text>
        <Text style={styles.headerSubtitle}>
          {messageCount} conversation{messageCount !== 1 ? 's' : ''}
        </Text>
      </View>
    </View>
    
    {unreadCount > 0 && (
      <View style={styles.unreadTotalBadge}>
        <Ionicons name="mail-unread" size={14} color={COLORS.white} />
        <Text style={styles.unreadTotalText}>{unreadCount} non lu{unreadCount !== 1 ? 's' : ''}</Text>
      </View>
    )}
  </View>
));

// ==================== ÉTATS VIDES / ERREUR / CHARGEMENT ====================
const LoadingState = memo(() => (
  <View style={styles.stateContainer}>
    <View style={styles.stateIconContainer}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
    <Text style={styles.stateTitle}>Chargement...</Text>
    <Text style={styles.stateSubtitle}>Récupération de vos messages</Text>
  </View>
));

const AuthState = memo(({ onLogin }) => (
  <View style={styles.stateContainer}>
    <LinearGradient
      colors={[COLORS.primary, COLORS.primaryDark]}
      style={styles.stateIconGradient}
    >
      <Ionicons name="chatbubbles" size={50} color={COLORS.white} />
    </LinearGradient>
    
    <Text style={styles.stateTitle}>Messages</Text>
    <Text style={styles.stateSubtitle}>
      Connectez-vous pour accéder à vos conversations privées
    </Text>
    
    <TouchableOpacity style={styles.primaryButton} onPress={onLogin} activeOpacity={0.8}>
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark]}
        style={styles.primaryButtonGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Ionicons name="log-in-outline" size={20} color={COLORS.white} />
        <Text style={styles.primaryButtonText}>Se connecter</Text>
      </LinearGradient>
    </TouchableOpacity>
  </View>
));

const ErrorState = memo(({ error, onRetry }) => (
  <View style={styles.stateContainer}>
    <View style={[styles.stateIconContainer, styles.stateIconError]}>
      <Ionicons name="cloud-offline" size={50} color={COLORS.error} />
    </View>
    
    <Text style={styles.stateTitle}>Oups !</Text>
    <Text style={styles.stateSubtitle}>{error}</Text>
    
    <TouchableOpacity style={styles.retryButton} onPress={onRetry} activeOpacity={0.8}>
      <Ionicons name="refresh" size={18} color={COLORS.white} />
      <Text style={styles.retryButtonText}>Réessayer</Text>
    </TouchableOpacity>
  </View>
));

const EmptyState = memo(() => (
  <View style={styles.stateContainer}>
    <View style={styles.stateIconContainer}>
      <MaterialCommunityIcons name="chat-sleep" size={60} color={COLORS.textLight} />
    </View>
    
    <Text style={styles.stateTitle}>Aucune conversation</Text>
    <Text style={styles.stateSubtitle}>
      Vos messages apparaîtront ici.{'\n'}Commencez à discuter avec quelqu'un !
    </Text>
    
    <View style={styles.emptyHint}>
      <Ionicons name="information-circle" size={18} color={COLORS.primary} />
      <Text style={styles.emptyHintText}>
        Visitez le profil d'un membre pour lui envoyer un message
      </Text>
    </View>
  </View>
));

// Séparateur memoized
const ItemSeparator = memo(() => <View style={styles.separator} />);

// ==================== COMPOSANT PRINCIPAL ====================
const MessagesSection = ({ navigation }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userId, setUserId] = useState(null);
  const intervalRef = useRef(null);
  const isMounted = useRef(true);

  useEffect(() => {
    checkAuthentication();
    return () => {
      isMounted.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (userId) {
        fetchMessages(userId, false);
        startAutoRefresh();
      }

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }, [userId])
  );

  const startAutoRefresh = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    intervalRef.current = setInterval(() => {
      if (isMounted.current && userId) {
        fetchMessages(userId, false);
      }
    }, 7000);
  }, [userId]);

  const checkAuthentication = async () => {
    try {
      const userJson = await AsyncStorage.getItem("user");
      if (userJson) {
        const userData = JSON.parse(userJson);
        const parsedUser = Array.isArray(userData) ? userData[0] : userData;

        if (parsedUser && parsedUser.IdMembre) {
          setIsAuthenticated(true);
          setUserId(parsedUser.IdMembre);
          fetchMessages(parsedUser.IdMembre, true);
        } else {
          setIsAuthenticated(false);
          setLoading(false);
        }
      } else {
        setIsAuthenticated(false);
        setLoading(false);
      }
    } catch (err) {
      console.error('Authentication check error:', err);
      setIsAuthenticated(false);
      setLoading(false);
    }
  };

  const formatDate = useCallback((dateString) => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '';

      const now = new Date();
      const diff = now - date;
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));

      if (days === 0) {
        return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      } else if (days === 1) {
        return 'Hier';
      } else if (days < 7) {
        return date.toLocaleDateString('fr-FR', { weekday: 'short' });
      } else {
        return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
      }
    } catch {
      return '';
    }
  }, []);

  const fetchMessages = useCallback(async (userIdToFetch, showLoading = true) => {
    if (showLoading) {
      setLoading(true);
    }
    
    try {
      const response = await axios.get(
        `${API_URL}/Api/lastMessage.php?idMembre=${userIdToFetch}`
      );

      if (!isMounted.current) return;

      const validMessages = response.data.map((message, index) => ({
        id: message.IdMessage || `temp-${index}`,
        IdMessage: message.IdMessage,
        InterlocuteurId: message.InterlocuteurId,
        nomUtilisateur: message.InterlocuteurPseudo || 'Utilisateur inconnu',
        dernierMessage: message.Message || '',
        dateMessage: message.Date || new Date().toISOString(),
        formattedDate: formatDate(message.Date),
        nonLu:
          parseInt(message.MessagesNonLus) !== 0 && message.InterlocuteurId !== userIdToFetch
            ? message.MessagesNonLus || 1
            : 0,
        PP: message.InterlocuteurEmail,
      }));

      setMessages(validMessages.sort((a, b) => b.IdMessage - a.IdMessage));
      setError(null);
    } catch (err) {
      if (isMounted.current) {
        setError('Impossible de charger les messages');
        console.error('Erreur lors du chargement des messages:', err);
      }
    } finally {
      if (isMounted.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [formatDate]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    if (userId) {
      fetchMessages(userId, false);
    }
  }, [userId, fetchMessages]);

  const handleMessagePress = useCallback((item) => {
    navigation.navigate('ModalStack', {
      screen: 'Chat',
      params: { IdInterlocuteur: item.InterlocuteurId, IdUser: userId },
    });
  }, [navigation, userId]);

  const handleLogin = useCallback(() => {
    navigation.navigate('Login');
  }, [navigation]);

  const handleRetry = useCallback(() => {
    if (userId) {
      fetchMessages(userId, true);
    }
  }, [userId, fetchMessages]);

  // Render item avec useCallback
  const renderItem = useCallback(({ item }) => (
    <MessageItem
      item={item}
      onPress={() => handleMessagePress(item)}
    />
  ), [handleMessagePress]);

  // Key extractor
  const keyExtractor = useCallback((item) => item.id.toString(), []);

  // getItemLayout pour optimisation du scroll
  const getItemLayout = useCallback((data, index) => ({
    length: MESSAGE_ITEM_HEIGHT + 10, // hauteur + separator
    offset: (MESSAGE_ITEM_HEIGHT + 10) * index,
    index,
  }), []);

  // Calcul des non lus (memoized)
  const unreadCount = messages.reduce((sum, m) => sum + (m.nonLu > 0 ? 1 : 0), 0);

  // Header component
  const ListHeaderComponent = useCallback(() => {
    if (messages.length === 0) return null;
    return <SectionHeader messageCount={messages.length} unreadCount={unreadCount} />;
  }, [messages.length, unreadCount]);

  // États de chargement et d'authentification
  if (loading && !messages.length) {
    return (
      <View style={styles.container}>
        <LoadingState />
      </View>
    );
  }

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <AuthState onLogin={handleLogin} />
      </View>
    );
  }

  if (error && !messages.length) {
    return (
      <View style={styles.container}>
        <ErrorState error={error} onRetry={handleRetry} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={messages}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListHeaderComponent={ListHeaderComponent}
        ListEmptyComponent={EmptyState}
        ItemSeparatorComponent={ItemSeparator}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        
        // Pull to refresh
        refreshing={refreshing}
        onRefresh={handleRefresh}
        
        // ===== OPTIMISATIONS PERFORMANCES =====
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        updateCellsBatchingPeriod={50}
        initialNumToRender={10}
        windowSize={10}
        getItemLayout={getItemLayout}
        
        // Éviter les re-renders de la liste entière
        extraData={unreadCount}
      />
    </View>
  );
};

// ==================== STYLES ====================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexGrow: 1,
    paddingBottom: 20,
  },

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EBF4FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  headerSubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  unreadTotalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  unreadTotalText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },

  // Message Card
  messageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    padding: 14,
    height: MESSAGE_ITEM_HEIGHT,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  messageCardUnread: {
    backgroundColor: COLORS.unreadBg,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  separator: {
    height: 10,
  },

  // Avatar
  avatarContainer: {
    position: 'relative',
    marginRight: 14,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.border,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onlineIndicatorInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.success,
  },

  // Message Content
  messageContent: {
    flex: 1,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textDark,
    flex: 1,
    marginRight: 8,
  },
  userNameUnread: {
    fontWeight: '700',
  },
  messageTime: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  messageTimeUnread: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  messagePreview: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  lastMessage: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textMuted,
    lineHeight: 20,
  },
  lastMessageUnread: {
    color: COLORS.textDark,
    fontWeight: '500',
  },
  unreadBadge: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    marginLeft: 10,
  },
  unreadCount: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },

  // Chevron
  chevronContainer: {
    marginLeft: 8,
    opacity: 0.5,
  },

  // States
  stateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  stateIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#EBF4FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  stateIconGradient: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  stateIconError: {
    backgroundColor: '#FFE5E5',
  },
  stateTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 8,
    textAlign: 'center',
  },
  stateSubtitle: {
    fontSize: 15,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
  },

  // Buttons
  primaryButton: {
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 14,
    gap: 10,
  },
  primaryButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.error,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    gap: 8,
  },
  retryButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '600',
  },

  // Empty Hint
  emptyHint: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF4FF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 10,
    maxWidth: 300,
  },
  emptyHintText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.primary,
    lineHeight: 18,
  },
});

export default MessagesSection;