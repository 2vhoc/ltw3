import React, { useCallback, useState, useEffect } from "react";
import { Typography, Card, CardMedia, CardContent, Divider, List, ListItem, ListItemText, Button, TextField } from "@mui/material";
import { Link, useParams, useSearchParams } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import { API_URL } from "../../config";
import "./styles.css";

/**
 * Define UserPhotos, a React component of Project 4.
 */
function UserPhotos({ advancedMode, loggedInUser }) {
    const { userId } = useParams();
    const [photos, setPhotos] = useState(null);
    const [searchParams, setSearchParams] = useSearchParams();
    const [newComments, setNewComments] = useState({});
    const hasStepParam = searchParams.has("step");

    const parsedIndex = parseInt(searchParams.get("step") || "0", 10);
    const currentIndex = Number.isNaN(parsedIndex) ? 0 : parsedIndex;
    const setCurrentIndex = (newIndex) => {
        setSearchParams({ step: newIndex.toString() });
    };

    const fetchPhotos = useCallback(() => {
        fetchModel('/photosOfUser/' + userId).then(data => {
            setPhotos(data);
            if (!hasStepParam) {
                setSearchParams({ step: "0" });
            }
        }).catch(err => {
            console.error("Lỗi khi kéo Photos:", err);
        });
    }, [hasStepParam, setSearchParams, userId]);

    useEffect(() => {
        fetchPhotos();
        
        const handlePhotoUploaded = () => {
            fetchPhotos();
        };
        window.addEventListener("photoUploaded", handlePhotoUploaded);
        
        return () => {
            window.removeEventListener("photoUploaded", handlePhotoUploaded);
        };
    }, [fetchPhotos]);

    const handleAddComment = async (photoId) => {
        const commentText = newComments[photoId];
        if (!commentText || commentText.trim() === "") return;

        try {
            const response = await fetch(`${API_URL}/commentsOfPhoto/${photoId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ comment: commentText }),
                credentials: "include"
            });
            if (response.ok) {
                setNewComments((current) => ({ ...current, [photoId]: "" }));
                fetchPhotos();
            } else {
                const errorText = await response.text();
                alert(errorText || "Failed to add comment");
            }
        } catch (error) {
            console.error("Error adding comment", error);
        }
    };

    const handleCommentChange = (photoId, text) => {
        setNewComments((current) => ({ ...current, [photoId]: text }));
    };

    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    if (!photos) {
        return <Typography variant="h6">Đang tải chùm ảnh...</Typography>;
    }

    if (photos.length === 0) {
        return <Typography variant="h6">Không tìm thấy ảnh của người này.</Typography>;
    }

    const safeIndex = Math.min(Math.max(currentIndex, 0), photos.length - 1);
    const photosToRender = advancedMode ? [photos[safeIndex]] : photos;

    return (
        <div className="user-photos">
            {advancedMode && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <Button 
                        variant="contained" 
                        disabled={safeIndex === 0} 
                        onClick={() => setCurrentIndex(safeIndex - 1)}
                    >
                        ◀ Back
                    </Button>
                    <Typography variant="h6">Photo {safeIndex + 1} of {photos.length}</Typography>
                    <Button 
                        variant="contained" 
                        disabled={safeIndex === photos.length - 1} 
                        onClick={() => setCurrentIndex(safeIndex + 1)}
                    >
                        Next ▶
                    </Button>
                </div>
            )}

            {photosToRender.map(photo => (
                <Card key={photo._id} style={{ marginBottom: '24px' }}>
                    <CardMedia
                        component="img"
                        image={`${API_URL}/images/${photo.file_name}`}
                        alt={photo.file_name}
                    />
                    <CardContent>
                        <Typography variant="caption" color="textSecondary" display="block" gutterBottom>
                            Date uploaded: {formatDate(photo.date_time)}
                        </Typography>

                        <Typography variant="subtitle1" style={{ marginTop: '16px' }}>Comments</Typography>
                        <Divider />
                        <List>
                            {(!photo.comments || photo.comments.length === 0) && (
                                <Typography variant="body2" color="textSecondary" style={{ marginTop: '8px' }}>
                                    No comments yet.
                                </Typography>
                            )}
                            {photo.comments && photo.comments.map(comment => (
                                <ListItem key={comment._id} alignItems="flex-start" disableGutters>
                                    <ListItemText
                                        primary={
                                            comment.user ? (
                                                <Link to={`/users/${comment.user._id}`} style={{ textDecoration: 'none', fontWeight: 'bold' }}>
                                                    {comment.user.first_name} {comment.user.last_name}
                                                </Link>
                                            ) : (
                                                <Typography component="span" variant="body2" color="textSecondary">
                                                    Unknown user
                                                </Typography>
                                            )
                                        }
                                        secondary={
                                            <>
                                                <Typography variant="caption" color="textSecondary" display="block" gutterBottom>
                                                    {formatDate(comment.date_time)}
                                                </Typography>
                                                <Typography variant="body2" color="textPrimary">
                                                    {comment.comment}
                                                </Typography>
                                            </>
                                        }
                                    />
                                </ListItem>
                            ))}
                        </List>

                        {loggedInUser && (
                            <div style={{ marginTop: '16px', display: 'flex', gap: '10px' }}>
                                <TextField
                                    fullWidth
                                    variant="outlined"
                                    size="small"
                                    placeholder="Add a comment..."
                                    value={newComments[photo._id] || ""}
                                    onChange={(e) => handleCommentChange(photo._id, e.target.value)}
                                />
                                <Button 
                                    variant="contained" 
                                    color="primary" 
                                    onClick={() => handleAddComment(photo._id)}
                                    disabled={!newComments[photo._id] || !newComments[photo._id].trim()}
                                >
                                    Post
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}

export default UserPhotos;
