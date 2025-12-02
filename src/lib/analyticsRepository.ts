import { supabase } from './supabaseClient';

// ============================================================================
// TYPES
// ============================================================================

export interface UserLanguageDistribution {
  target_language: string | null;
  preferred_language: string | null;
  user_count: number;
}

export interface ConversationStats {
  total_conversations: number;
  average_messages_per_conversation: number;
}

export interface ConversationTimelineEntry {
  date: string;
  count: number;
}

export interface ExerciseStats {
  total_exercises: number;
  active_exercises: number;
  active_ratio: number;
}

export interface TokenUsageStats {
  role: 'user' | 'assistant';
  estimated_tokens: number;
  message_count: number;
}

export interface RatingByLanguage {
  target_language: string | null;
  average_rating: number;
  review_count: number;
}

// ============================================================================
// 1. MARKET FIT & USER DEMOGRAPHICS
// ============================================================================

/**
 * Récupère la distribution des utilisateurs par langue cible et préférée
 * Lecture seule depuis user_profiles
 */
export async function getUserLanguageDistribution(): Promise<UserLanguageDistribution[]> {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('target_language, preferred_language');

    if (error) {
      console.error('Error fetching user language distribution:', error);
      return [];
    }

    if (!data) return [];

    // Agrégation côté client
    const distributionMap = new Map<string, UserLanguageDistribution>();

    data.forEach((profile) => {
      const key = `${profile.target_language || 'null'}_${profile.preferred_language || 'null'}`;
      const existing = distributionMap.get(key);

      if (existing) {
        existing.user_count += 1;
      } else {
        distributionMap.set(key, {
          target_language: profile.target_language,
          preferred_language: profile.preferred_language,
          user_count: 1,
        });
      }
    });

    return Array.from(distributionMap.values()).sort((a, b) => b.user_count - a.user_count);
  } catch (err) {
    console.error('Error in getUserLanguageDistribution:', err);
    return [];
  }
}

// ============================================================================
// 2. ENGAGEMENT & RETENTION
// ============================================================================

/**
 * Récupère les statistiques de base sur les conversations
 * Lecture seule depuis chat_conversations et chat_messages
 */
export async function getConversationStats(): Promise<ConversationStats> {
    try {
      // Récupérer toutes les conversations
      const { data: conversations, error: convError } = await supabase
        .from('chat_conversations')
        .select('id');
  
      // 🔍 DEBUG
      console.log("DEBUG conversation data:", conversations, "ERROR:", convError);
  
      if (convError) {
        console.error('Error fetching conversations:', convError);
        return { total_conversations: 0, average_messages_per_conversation: 0 };
      }
  
      const totalConversations = conversations?.length || 0;
  
      if (totalConversations === 0) {
        return { total_conversations: 0, average_messages_per_conversation: 0 };
      }
  
      // Récupérer tous les messages
      const { data: messages, error: msgError } = await supabase
        .from('chat_messages')
        .select('conversation_id');
  
      if (msgError) {
        console.error('Error fetching messages:', msgError);
        return { total_conversations: totalConversations, average_messages_per_conversation: 0 };
      }
  
      const totalMessages = messages?.length || 0;
      const averageMessages = totalConversations > 0 ? totalMessages / totalConversations : 0;
  
      return {
        total_conversations: totalConversations,
        average_messages_per_conversation: Math.round(averageMessages * 100) / 100,
      };
    } catch (err) {
      console.error('Error in getConversationStats:', err);
      return { total_conversations: 0, average_messages_per_conversation: 0 };
    }
  }
  
/**
 * Récupère la timeline des conversations groupées par jour
 * Lecture seule depuis chat_conversations
 */
export async function getConversationsTimeline(): Promise<ConversationTimelineEntry[]> {
  try {
    const { data, error } = await supabase
      .from('chat_conversations')
      .select('updated_at, created_at');

    if (error) {
      console.error('Error fetching conversations timeline:', error);
      return [];
    }

    if (!data) return [];

    // Grouper par jour (utiliser created_at ou updated_at)
    const timelineMap = new Map<string, number>();

    data.forEach((conv) => {
      const date = conv.created_at ? new Date(conv.created_at).toISOString().split('T')[0] : null;
      if (date) {
        const count = timelineMap.get(date) || 0;
        timelineMap.set(date, count + 1);
      }
    });

    const timeline: ConversationTimelineEntry[] = Array.from(timelineMap.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return timeline;
  } catch (err) {
    console.error('Error in getConversationsTimeline:', err);
    return [];
  }
}

// ============================================================================
// 3. CONTENT EFFICACY
// ============================================================================

/**
 * Récupère les statistiques sur les exercices suggérés
 * Lecture seule depuis suggested_exercises
 */
export async function getSuggestedExercisesStats(): Promise<ExerciseStats> {
  try {
    const { data, error } = await supabase
      .from('suggested_exercises')
      .select('is_active, exercises');

    if (error) {
      console.error('Error fetching suggested exercises:', error);
      return { total_exercises: 0, active_exercises: 0, active_ratio: 0 };
    }

    if (!data) return { total_exercises: 0, active_exercises: 0, active_ratio: 0 };

    let totalExercises = 0;
    let activeExercises = 0;

    data.forEach((exercise) => {
      // Compter les exercices dans le JSONB
      if (exercise.exercises && Array.isArray(exercise.exercises)) {
        totalExercises += exercise.exercises.length;
      } else if (exercise.exercises && typeof exercise.exercises === 'object') {
        // Si c'est un objet, compter les clés ou traiter comme un seul exercice
        totalExercises += 1;
      } else {
        totalExercises += 1; // Un exercice par ligne si pas de JSONB
      }

      if (exercise.is_active) {
        activeExercises += 1;
      }
    });

    const activeRatio = totalExercises > 0 ? activeExercises / totalExercises : 0;

    return {
      total_exercises: totalExercises,
      active_exercises: activeExercises,
      active_ratio: Math.round(activeRatio * 100) / 100,
    };
  } catch (err) {
    console.error('Error in getSuggestedExercisesStats:', err);
    return { total_exercises: 0, active_exercises: 0, active_ratio: 0 };
  }
}

/**
 * Récupère les statistiques d'utilisation des conversation starters
 * Lecture seule depuis conversation_starters
 */
export async function getStarterUsage(): Promise<{ total_starters: number; active_starters: number }> {
    try {
      const { data, error } = await supabase
        .from('conversation_starters')
        .select('id'); // 👈 plus de is_active
  
      if (error) {
        console.error('Error fetching conversation starters:', error);
        return { total_starters: 0, active_starters: 0 };
      }
  
      if (!data) return { total_starters: 0, active_starters: 0 };
  
      const totalStarters = data.length;
  
      // Il n'y a pas de notion d'“actif” dans le schéma, on considère donc
      // que tous les starters définis sont actifs.
      const activeStarters = totalStarters;
  
      return { total_starters: totalStarters, active_starters: activeStarters };
    } catch (err) {
      console.error('Error in getStarterUsage:', err);
      return { total_starters: 0, active_starters: 0 };
    }
  }
  

// ============================================================================
// 4. TOKEN / COST APPROXIMATION
// ============================================================================

/**
 * Estime l'utilisation de tokens par rôle (user vs assistant)
 * Lecture seule depuis chat_messages
 * Approximation: 1 token ≈ 4 caractères (estimation simple)
 */
export async function getEstimatedTokenUsageByRole(): Promise<TokenUsageStats[]> {
  try {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('role, content');

    if (error) {
      console.error('Error fetching messages for token estimation:', error);
      return [];
    }

    if (!data) return [];

    const statsMap = new Map<'user' | 'assistant', { tokens: number; count: number }>();

    data.forEach((msg) => {
      const role = (msg.role as 'user' | 'assistant') || 'user';
      const contentLength = msg.content?.length || 0;
      // Approximation: 1 token ≈ 4 caractères
      const estimatedTokens = Math.ceil(contentLength / 4);

      const existing = statsMap.get(role);
      if (existing) {
        existing.tokens += estimatedTokens;
        existing.count += 1;
      } else {
        statsMap.set(role, { tokens: estimatedTokens, count: 1 });
      }
    });

    return Array.from(statsMap.entries()).map(([role, { tokens, count }]) => ({
      role,
      estimated_tokens: tokens,
      message_count: count,
    }));
  } catch (err) {
    console.error('Error in getEstimatedTokenUsageByRole:', err);
    return [];
  }
}

// ============================================================================
// 5. SENTIMENT & QUALITY
// ============================================================================

/**
 * Récupère les notes moyennes par langue cible
 * Lecture seule depuis reviews et user_profiles
 * Jointure côté client si nécessaire
 */
export async function getAverageRatingByLanguage(): Promise<RatingByLanguage[]> {
    try {
      // On ne peut pas lier les reviews à un user_profile car il n'y a pas de user_id dans la table reviews.
      // On calcule donc une moyenne globale.
      const { data: reviews, error: reviewsError } = await supabase
        .from('reviews')
        .select('rating');
  
      if (reviewsError) {
        console.error('Error fetching reviews:', reviewsError);
        return [];
      }
  
      if (!reviews || reviews.length === 0) return [];
  
      let totalRating = 0;
      let count = 0;
  
      reviews.forEach((review) => {
        if (typeof review.rating === 'number') {
          totalRating += review.rating;
          count += 1;
        }
      });
  
      if (count === 0) return [];
  
      const averageRating = Math.round((totalRating / count) * 100) / 100;
  
      // On renvoie une seule entrée "globale"
      return [
        {
          target_language: null,      // ou 'All' si tu préfères changer le type
          average_rating: averageRating,
          review_count: count,
        },
      ];
    } catch (err) {
      console.error('Error in getAverageRatingByLanguage:', err);
      return [];
    }
  }
  

