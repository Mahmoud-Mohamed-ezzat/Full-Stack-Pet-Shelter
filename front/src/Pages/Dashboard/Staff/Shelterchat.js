import React, { useState, useRef, useEffect } from 'react';
import * as signalR from '@microsoft/signalr';
import '../../Website/chat.css';
import axiosInstance from '../../../config/axious';

const Staffchat = () => {
  const [shelters, setShelters] = useState([]);
  const [selectedShelter, setSelectedShelter] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [sendError, setSendError] = useState(null);
  const messagesEndRef = useRef(null);

  const user = JSON.parse(localStorage.getItem('user'));
  const ADOPTER_ID = user?.id;  const [connection, setConnection] = useState(null);

  useEffect(() => {
    const fetchShelters = async () => {
      try {
        const response = await axiosInstance.get('api/Messages/Adopters', {
          params: { id: ADOPTER_ID }
        });
        setShelters(response.data);
      } catch (error) {
        console.error('Error fetching shelters:', error);
      }
    };

    fetchShelters();
  }, []);

  useEffect(() => {
    const newConnection = new signalR.HubConnectionBuilder()
      .withUrl('http://localhost:5073/messageHub')
      .configureLogging(signalR.LogLevel.Information)
      .withAutomaticReconnect()
      .build();

    setConnection(newConnection);

    return () => {
      if (newConnection) {
        newConnection.stop();
      }
    };
  }, []);

  useEffect(() => {
    const fetchMessages = async (shelterId) => {
      try {
        const response = await axiosInstance.get('api/Messages', {
          params: {
            ShelterId: shelterId,
            AdopterId: ADOPTER_ID
          }
        });

        const formattedMessages = response.data.map(msg => ({
          ...msg,
          timestamp: new Date(msg.createdAt),
          isMine: msg.senderId === ADOPTER_ID,
          belongsToShelter: msg.receiverId === shelterId.toString() || 
                            msg.senderId === shelterId.toString()
        }));

        setMessages(formattedMessages);
        scrollToBottom();
      } catch (error) {
        console.error('Error fetching messages:', error);
      }
    };

    if (selectedShelter) {
      fetchMessages(selectedShelter.id);
    }
  }, [selectedShelter]);

  useEffect(() => {
    if (connection && selectedShelter) {
      connection.start()
        .then(() => {
          console.log("Connected to SignalR");
          connection.invoke("JoinUserGroup", ADOPTER_ID)
            .catch(err => console.error('Error joining group:', err));
        })
        .catch(err => console.error('SignalR Connection Error: ', err));

      connection.on("ReceiveMessage", (messageId, senderId, messageContent) => {
        const newMessage = {
          id: messageId,
          senderId,
          receiverId: ADOPTER_ID === senderId ? selectedShelter?.id : ADOPTER_ID,
          messageContent,
          timestamp: new Date(),
          isMine: senderId === ADOPTER_ID,
          belongsToShelter: true
        };

        setMessages(prevMessages => {
          if (!prevMessages.some(msg => msg.id === messageId)) {
            return [...prevMessages, newMessage];
          }
          return prevMessages;
        });
        scrollToBottom();
      });

      return () => {
        connection.off("ReceiveMessage");
      };
    }
  }, [connection, selectedShelter]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedShelter || !connection) return;

    const tempId = Math.random().toString(36).substr(2, 9);
    const newMessageData = {
      id: tempId,
      senderId: ADOPTER_ID,
      receiverId: selectedShelter.id.toString(),
      messageContent: newMessage,
      timestamp: new Date(),
      isMine: true,
      belongsToShelter: true,
      isTemporary: true
    };

    setMessages(prev => [...prev, newMessageData]);
    setNewMessage('');
    setSendError(null);

    try {
      await connection.invoke("SendMessageToUser", ADOPTER_ID, selectedShelter.id.toString(), newMessage);

      const successHandler = (messageId, senderId, content) => {
        if (senderId === ADOPTER_ID && content === newMessage) {
          setMessages(prev => prev.map(msg =>
            msg.id === tempId ? { ...msg, id: messageId, isTemporary: false } : msg
          ));
          connection.off("ReceiveMessage", successHandler);
        }
      };

      connection.on("ReceiveMessage", successHandler);
    } catch (error) {
      console.error('Error sending message:', error);
      setSendError('Failed to send message. Please try again.');
      setMessages(prev => prev.map(msg =>
        msg.id === tempId ? { ...msg, isFailed: true } : msg
      ));
    }
  };

  const handleRetry = (messageId) => {
    const message = messages.find(msg => msg.id === messageId);
    if (message) {
      setNewMessage(message.messageContent);
      setMessages(prev => prev.filter(msg => msg.id !== messageId));
      handleSendMessage();
    }
  };

  return (
    <div className="chat-container">
      <div className="shelters-list">
        <h2>Adopters</h2>
        <ul>
          {shelters.map((shelter) => (
            <li
              key={shelter.id}
              className={selectedShelter?.id === shelter.id ? 'active' : ''}
              onClick={() => setSelectedShelter(shelter)}
            >
              {shelter.name}
            </li>
          ))}
        </ul>
      </div>

      <div className="chat-area">
        {selectedShelter ? (
          <>
            <div className="messages-container">
              {messages.map((message) => (
                <div key={message.id} className={`message ${message.isMine ? 'sent' : 'received'} ${message.isFailed ? 'failed' : ''}`}>
                  <div className="message-header">
                    <span>{message.isMine ? 'You' : selectedShelter.name}</span>
                    <span>{message.timestamp.toLocaleTimeString()}</span>
                    {message.isFailed && (
                      <button onClick={() => handleRetry(message.id)}>Retry</button>
                    )}
                  </div>
                  <div className="message-content">
                    {message.messageContent}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            {sendError && <div className="error-message">{sendError}</div>}
            <div className="message-input">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message"
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              />
              <button onClick={handleSendMessage}>Send</button>
            </div>
          </>
        ) : (
          <div className="select-shelter">Select an adopter to respond to their inquiries</div>
        )}
      </div>
    </div>
  );
};

export default Staffchat;