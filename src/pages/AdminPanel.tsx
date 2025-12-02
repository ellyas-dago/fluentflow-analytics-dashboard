import { useEffect, useState } from 'react';
import {
  getUserLanguageDistribution,
  getConversationStats,
  getConversationsTimeline,
  getSuggestedExercisesStats,
  getStarterUsage,
  getEstimatedTokenUsageByRole,
  getAverageRatingByLanguage,
  type UserLanguageDistribution,
  type ConversationStats,
  type ConversationTimelineEntry,
  type ExerciseStats,
  type TokenUsageStats,
  type RatingByLanguage,
} from '../lib/analyticsRepository';

export default function AdminPanel() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // États pour les données
  const [languageDistribution, setLanguageDistribution] = useState<UserLanguageDistribution[]>([]);
  const [conversationStats, setConversationStats] = useState<ConversationStats | null>(null);
  const [conversationTimeline, setConversationTimeline] = useState<ConversationTimelineEntry[]>([]);
  const [exerciseStats, setExerciseStats] = useState<ExerciseStats | null>(null);
  const [starterUsage, setStarterUsage] = useState<{ total_starters: number; active_starters: number } | null>(null);
  const [tokenUsage, setTokenUsage] = useState<TokenUsageStats[]>([]);
  const [ratingsByLanguage, setRatingsByLanguage] = useState<RatingByLanguage[]>([]);

  useEffect(() => {
    async function fetchAllAnalytics() {
      setLoading(true);
      setError(null);

      try {
        // Charger toutes les données en parallèle
        const [
          langDist,
          convStats,
          timeline,
          exStats,
          starters,
          tokens,
          ratings,
        ] = await Promise.all([
          getUserLanguageDistribution(),
          getConversationStats(),
          getConversationsTimeline(),
          getSuggestedExercisesStats(),
          getStarterUsage(),
          getEstimatedTokenUsageByRole(),
          getAverageRatingByLanguage(),
        ]);

        setLanguageDistribution(langDist);
        setConversationStats(convStats);
        setConversationTimeline(timeline);
        setExerciseStats(exStats);
        setStarterUsage(starters);
        setTokenUsage(tokens);
        setRatingsByLanguage(ratings);
      } catch (err) {
        console.error('Error fetching analytics:', err);
        setError('Erreur lors du chargement des données. Vérifiez votre connexion Supabase.');
      } finally {
        setLoading(false);
      }
    }

    fetchAllAnalytics();
  }, []);

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <p>Chargement des analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: 'red' }}>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
      <header style={{ marginBottom: '2rem', borderBottom: '2px solid #e0e0e0', paddingBottom: '1rem' }}>
        <h1 style={{ margin: 0, color: '#333' }}>FluentFlow - Tableau de Bord Analytics</h1>
        <p style={{ margin: '0.5rem 0 0 0', color: '#666' }}>Vue en lecture seule - Instructeur</p>
      </header>

      {/* 1. User Language Distribution */}
      <section style={{ marginBottom: '3rem', padding: '1.5rem', backgroundColor: '#f9f9f9', borderRadius: '8px' }}>
        <h2 style={{ marginTop: 0, color: '#444' }}>1. Distribution des Langues Utilisateur</h2>
        {languageDistribution.length > 0 ? (
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
            <thead>
              <tr style={{ backgroundColor: '#e0e0e0' }}>
                <th style={{ padding: '0.75rem', textAlign: 'left', border: '1px solid #ccc' }}>Langue Cible</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', border: '1px solid #ccc' }}>Langue Préférée</th>
                <th style={{ padding: '0.75rem', textAlign: 'right', border: '1px solid #ccc' }}>Nombre d'Utilisateurs</th>
              </tr>
            </thead>
            <tbody>
              {languageDistribution.map((dist, idx) => (
                <tr key={idx} style={{ backgroundColor: idx % 2 === 0 ? '#fff' : '#f5f5f5' }}>
                  <td style={{ padding: '0.75rem', border: '1px solid #ccc' }}>{dist.target_language || 'N/A'}</td>
                  <td style={{ padding: '0.75rem', border: '1px solid #ccc' }}>{dist.preferred_language || 'N/A'}</td>
                  <td style={{ padding: '0.75rem', textAlign: 'right', border: '1px solid #ccc' }}>{dist.user_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p style={{ color: '#666' }}>Aucune donnée disponible</p>
        )}
      </section>

      {/* 2. Engagement Overview */}
      <section style={{ marginBottom: '3rem', padding: '1.5rem', backgroundColor: '#f9f9f9', borderRadius: '8px' }}>
        <h2 style={{ marginTop: 0, color: '#444' }}>2. Vue d'Ensemble de l'Engagement</h2>
        {conversationStats ? (
          <div style={{ marginTop: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
              <div style={{ padding: '1rem', backgroundColor: '#fff', borderRadius: '4px', border: '1px solid #ddd' }}>
                <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: '#666' }}>Total Conversations</h3>
                <p style={{ margin: 0, fontSize: '2rem', fontWeight: 'bold', color: '#333' }}>
                  {conversationStats.total_conversations}
                </p>
              </div>
              <div style={{ padding: '1rem', backgroundColor: '#fff', borderRadius: '4px', border: '1px solid #ddd' }}>
                <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: '#666' }}>Moyenne Messages/Conversation</h3>
                <p style={{ margin: 0, fontSize: '2rem', fontWeight: 'bold', color: '#333' }}>
                  {conversationStats.average_messages_per_conversation}
                </p>
              </div>
            </div>

            {conversationTimeline.length > 0 && (
              <div style={{ marginTop: '2rem' }}>
                <h3 style={{ color: '#444' }}>Timeline des Conversations</h3>
                <div style={{ maxHeight: '300px', overflowY: 'auto', marginTop: '1rem' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#e0e0e0', position: 'sticky', top: 0 }}>
                        <th style={{ padding: '0.75rem', textAlign: 'left', border: '1px solid #ccc' }}>Date</th>
                        <th style={{ padding: '0.75rem', textAlign: 'right', border: '1px solid #ccc' }}>Nombre</th>
                      </tr>
                    </thead>
                    <tbody>
                      {conversationTimeline.map((entry, idx) => (
                        <tr key={idx} style={{ backgroundColor: idx % 2 === 0 ? '#fff' : '#f5f5f5' }}>
                          <td style={{ padding: '0.75rem', border: '1px solid #ccc' }}>{entry.date}</td>
                          <td style={{ padding: '0.75rem', textAlign: 'right', border: '1px solid #ccc' }}>{entry.count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ) : (
          <p style={{ color: '#666' }}>Aucune donnée disponible</p>
        )}
      </section>

      {/* 3. Content & Exercises */}
      <section style={{ marginBottom: '3rem', padding: '1.5rem', backgroundColor: '#f9f9f9', borderRadius: '8px' }}>
        <h2 style={{ marginTop: 0, color: '#444' }}>3. Contenu & Exercices</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
          {exerciseStats && (
            <div style={{ padding: '1rem', backgroundColor: '#fff', borderRadius: '4px', border: '1px solid #ddd' }}>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: '#666' }}>Exercices Suggérés</h3>
              <p style={{ margin: '0.25rem 0', fontSize: '1.1rem' }}>
                <strong>Total:</strong> {exerciseStats.total_exercises}
              </p>
              <p style={{ margin: '0.25rem 0', fontSize: '1.1rem' }}>
                <strong>Actifs:</strong> {exerciseStats.active_exercises}
              </p>
              <p style={{ margin: '0.25rem 0', fontSize: '1.1rem' }}>
                <strong>Ratio Actif:</strong> {(exerciseStats.active_ratio * 100).toFixed(1)}%
              </p>
            </div>
          )}

          {starterUsage && (
            <div style={{ padding: '1rem', backgroundColor: '#fff', borderRadius: '4px', border: '1px solid #ddd' }}>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: '#666' }}>Conversation Starters</h3>
              <p style={{ margin: '0.25rem 0', fontSize: '1.1rem' }}>
                <strong>Total:</strong> {starterUsage.total_starters}
              </p>
              <p style={{ margin: '0.25rem 0', fontSize: '1.1rem' }}>
                <strong>Actifs:</strong> {starterUsage.active_starters}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 4. Estimated Token Usage */}
      <section style={{ marginBottom: '3rem', padding: '1.5rem', backgroundColor: '#f9f9f9', borderRadius: '8px' }}>
        <h2 style={{ marginTop: 0, color: '#444' }}>4. Estimation d'Utilisation de Tokens</h2>
        {tokenUsage.length > 0 ? (
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
            <thead>
              <tr style={{ backgroundColor: '#e0e0e0' }}>
                <th style={{ padding: '0.75rem', textAlign: 'left', border: '1px solid #ccc' }}>Rôle</th>
                <th style={{ padding: '0.75rem', textAlign: 'right', border: '1px solid #ccc' }}>Tokens Estimés</th>
                <th style={{ padding: '0.75rem', textAlign: 'right', border: '1px solid #ccc' }}>Nombre de Messages</th>
              </tr>
            </thead>
            <tbody>
              {tokenUsage.map((usage, idx) => (
                <tr key={idx} style={{ backgroundColor: idx % 2 === 0 ? '#fff' : '#f5f5f5' }}>
                  <td style={{ padding: '0.75rem', border: '1px solid #ccc' }}>
                    {usage.role === 'user' ? 'Utilisateur' : 'Assistant'}
                  </td>
                  <td style={{ padding: '0.75rem', textAlign: 'right', border: '1px solid #ccc' }}>
                    {usage.estimated_tokens.toLocaleString()}
                  </td>
                  <td style={{ padding: '0.75rem', textAlign: 'right', border: '1px solid #ccc' }}>
                    {usage.message_count.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p style={{ color: '#666' }}>Aucune donnée disponible</p>
        )}
      </section>

      {/* 5. Ratings by Language */}
      <section style={{ marginBottom: '3rem', padding: '1.5rem', backgroundColor: '#f9f9f9', borderRadius: '8px' }}>
        <h2 style={{ marginTop: 0, color: '#444' }}>5. Notes Moyennes par Langue</h2>
        {ratingsByLanguage.length > 0 ? (
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
            <thead>
              <tr style={{ backgroundColor: '#e0e0e0' }}>
                <th style={{ padding: '0.75rem', textAlign: 'left', border: '1px solid #ccc' }}>Langue Cible</th>
                <th style={{ padding: '0.75rem', textAlign: 'right', border: '1px solid #ccc' }}>Note Moyenne</th>
                <th style={{ padding: '0.75rem', textAlign: 'right', border: '1px solid #ccc' }}>Nombre d'Avis</th>
              </tr>
            </thead>
            <tbody>
              {ratingsByLanguage.map((rating, idx) => (
                <tr key={idx} style={{ backgroundColor: idx % 2 === 0 ? '#fff' : '#f5f5f5' }}>
                  <td style={{ padding: '0.75rem', border: '1px solid #ccc' }}>{rating.target_language || 'N/A'}</td>
                  <td style={{ padding: '0.75rem', textAlign: 'right', border: '1px solid #ccc' }}>
                    {rating.average_rating.toFixed(2)} / 5
                  </td>
                  <td style={{ padding: '0.75rem', textAlign: 'right', border: '1px solid #ccc' }}>{rating.review_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p style={{ color: '#666' }}>Aucune donnée disponible</p>
        )}
      </section>

      <footer style={{ marginTop: '3rem', paddingTop: '1rem', borderTop: '2px solid #e0e0e0', textAlign: 'center', color: '#666' }}>
        <p style={{ margin: 0 }}>Dashboard en lecture seule - Aucune modification de données possible</p>
      </footer>
    </div>
  );
}

