'use client';

import React, { useState, useEffect } from 'react';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { MessageSquare, ThumbsUp, PlusCircle, User, AlertCircle, CheckCircle } from 'lucide-react';

interface Comment {
  id: string;
  content: string;
  student: { name: string; profilePic?: string };
  createdAt: string;
}

interface Post {
  id: string;
  title: string;
  content: string;
  likesCount: number;
  student: { id: string; name: string; profilePic?: string };
  comments: Comment[];
  createdAt: string;
}

const StudentCommunityPage = () => {
  const { user } = useAuth();
  
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  // New Post Form State
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [postError, setPostError] = useState('');
  const [postSuccess, setPostSuccess] = useState(false);

  // Comments State (tracked per postId)
  const [activePostComments, setActivePostComments] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState('');

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = () => {
    setLoading(true);
    apiRequest('/community')
      .then((data) => {
        setPosts(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setPostError('');
    setPostSuccess(false);

    if (!user) {
      setPostError('Please sign in to make a forum post.');
      return;
    }

    try {
      const newPost = await apiRequest('/community', 'POST', { title, content });
      setPosts((prev) => [newPost, ...prev]);
      setPostSuccess(true);
      setTitle('');
      setContent('');
      setShowCreate(false);
    } catch (err: any) {
      setPostError(err.message || 'Error creating post.');
    }
  };

  const handleLike = async (postId: string) => {
    try {
      // Local optimistic update
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, likesCount: p.likesCount + 1 } : p))
      );
      await apiRequest(`/community/${postId}/like`, 'PUT');
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddComment = async (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    if (!commentInput.trim() || !user) return;

    try {
      const newComment = await apiRequest(`/community/${postId}/comments`, 'POST', {
        content: commentInput,
      });

      // Append comment in local state
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, comments: [...p.comments, newComment] }
            : p
        )
      );
      setCommentInput('');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-slate-50 dark:bg-gray-950">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center space-x-2">
            <span>Student Community Board</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">Ask questions, share experiences, and recommend verified PGs</p>
        </div>

        {user && user.role === 'STUDENT' && (
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="glass-btn px-4 py-2 text-xs flex items-center space-x-1"
          >
            <PlusCircle size={16} />
            <span>Create Discussion</span>
          </button>
        )}
      </div>

      {/* Discussion Post Creator */}
      {showCreate && (
        <form
          onSubmit={handleCreatePost}
          className="glass-panel p-6 border border-slate-200/80 dark:border-white/10 shadow-xl space-y-4 mb-8"
        >
          <h3 className="font-bold text-sm uppercase tracking-wider mb-2">Start a New Discussion</h3>

          {postError && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold p-3 rounded-lg flex items-center space-x-2">
              <AlertCircle size={16} />
              <span>{postError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Best local tiffin service near GTB Nagar?"
              className="glass-input px-3 py-1.5 w-full text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Content Details</label>
            <textarea
              required
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Explain what you are searching or recommending..."
              className="glass-input p-3 w-full text-xs"
            />
          </div>

          <div className="flex space-x-3">
            <button type="submit" className="glass-btn px-4 py-2 text-xs font-bold">
              Publish Post
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="text-xs text-slate-400 hover:text-white px-3 py-2 font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Discussions Feed */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-36 rounded-xl bg-slate-800 animate-pulse border border-slate-700" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <p className="text-xs text-slate-500 font-medium italic text-center py-20">No posts on the community board yet.</p>
      ) : (
        <div className="space-y-6">
          {posts.map((post) => (
            <div
              key={post.id}
              className="glass-panel p-6 border border-slate-200/80 dark:border-white/10 shadow-lg space-y-4"
            >
              {/* Header profile info */}
              <div className="flex items-center space-x-3 border-b border-slate-800 pb-3">
                <img
                  src={post.student.profilePic || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                  alt={post.student.name}
                  className="w-10 h-10 rounded-full border border-indigo-500/20 object-cover"
                />
                <div>
                  <h4 className="font-bold text-xs">{post.student.name}</h4>
                  <p className="text-[10px] text-slate-500 font-semibold">
                    Posted on {new Date(post.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Title & Body */}
              <div className="space-y-2">
                <h3 className="text-base font-bold text-slate-950 dark:text-white">{post.title}</h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-medium">
                  {post.content}
                </p>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center space-x-6 border-t border-slate-800 pt-3 text-xs text-slate-400 font-bold">
                <button
                  onClick={() => handleLike(post.id)}
                  className="flex items-center space-x-1.5 hover:text-white transition"
                >
                  <ThumbsUp size={14} className="text-indigo-400" />
                  <span>Upvote ({post.likesCount})</span>
                </button>

                <button
                  onClick={() =>
                    setActivePostComments(activePostComments === post.id ? null : post.id)
                  }
                  className="flex items-center space-x-1.5 hover:text-white transition"
                >
                  <MessageSquare size={14} className="text-indigo-400" />
                  <span>Comments ({post.comments.length})</span>
                </button>
              </div>

              {/* Comments drawer */}
              {activePostComments === post.id && (
                <div className="bg-slate-900/40 dark:bg-slate-900/60 rounded-lg border border-slate-800 p-4 mt-3 space-y-4">
                  {post.comments.length > 0 && (
                    <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                      {post.comments.map((comment) => (
                        <div key={comment.id} className="text-xs">
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-indigo-400">{comment.student.name}</span>
                            <span className="text-[9px] text-slate-500">
                              {new Date(comment.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-slate-500 mt-1 pl-2 border-l border-indigo-500/20 leading-relaxed font-medium">
                            {comment.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {user ? (
                    <form
                      onSubmit={(e) => handleAddComment(e, post.id)}
                      className="flex space-x-2 pt-2 border-t border-slate-800"
                    >
                      <input
                        type="text"
                        required
                        value={commentInput}
                        onChange={(e) => setCommentInput(e.target.value)}
                        placeholder="Write a comment reply..."
                        className="glass-input px-3 py-1 flex-grow text-xs placeholder-slate-500"
                      />
                      <button
                        type="submit"
                        className="glass-btn px-4 py-1.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700"
                      >
                        Reply
                      </button>
                    </form>
                  ) : (
                    <p className="text-[10px] text-slate-500 italic text-center">Please sign in to write comment replies.</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentCommunityPage;
