import React, { useState, useEffect } from 'react';
import axios from 'axios';
// Import Bootstrap components
import { Container, Row, Col, Card, ListGroup, Form, Button, Navbar, Spinner, Alert } from 'react-bootstrap';
// Import icons
import { TicketDetailed, PlusCircleFill, Trash } from 'react-bootstrap-icons';
import './App.css';

const API_URL = 'http://localhost:5000/api';

function App() {
    const [tickets, setTickets] = useState([]);
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchTickets();
    }, []);

    const fetchTickets = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await axios.get(`${API_URL}/tickets`);
            setTickets(response.data);
        } catch (err) {
            setError("Failed to fetch tickets. Is the backend server running?");
            console.error("Error fetching tickets:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_URL}/tickets`, { title, description });
            setTitle('');
            setDescription('');
            fetchTickets(); // Refresh list after creating
            setSelectedTicket(null); // Deselect ticket
        } catch (err) {
            console.error("Error creating ticket:", err);
            setError("Failed to create ticket.");
        }
    };

    const handleDelete = async (ticketId) => {
        // Ask for confirmation before deleting
        if (window.confirm('Are you sure you want to delete this ticket permanently?')) {
            try {
                await axios.delete(`${API_URL}/tickets/${ticketId}`);
                // Refresh the ticket list by filtering out the deleted one
                setTickets(tickets.filter(ticket => ticket._id !== ticketId));
                // Clear the details view
                setSelectedTicket(null);
            } catch (err) {
                console.error("Error deleting ticket:", err);
                setError("Failed to delete ticket.");
            }
        }
    };

    return (
        <>
            <Navbar bg="primary" variant="dark" expand="lg" className="mb-4">
                <Container>
                    <Navbar.Brand href="#home">
                        <TicketDetailed size={24} className="me-2" />
                        HelpDesk Mini
                    </Navbar.Brand>
                </Container>
            </Navbar>

            <Container>
                {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
                <Row>
                    {/* Left Column */}
                    <Col md={5}>
                        <Card className="mb-4">
                            <Card.Header as="h5">All Tickets</Card.Header>
                            <ListGroup variant="flush">
                                {loading ? (
                                    <div className="text-center p-3">
                                        <Spinner animation="border" role="status">
                                            <span className="visually-hidden">Loading...</span>
                                        </Spinner>
                                    </div>
                                ) : tickets.length > 0 ? (
                                    tickets.map(ticket => (
                                        <ListGroup.Item
                                            key={ticket._id}
                                            action
                                            active={selectedTicket?._id === ticket._id}
                                            onClick={() => setSelectedTicket(ticket)}
                                            className="d-flex justify-content-between align-items-center"
                                        >
                                            #{ticket._id.slice(-6)} - {ticket.title}
                                            <span className={`badge bg-${ticket.status === 'Open' ? 'danger' : 'success'}`}>{ticket.status}</span>
                                        </ListGroup.Item>
                                    ))
                                ) : (
                                    <ListGroup.Item>No tickets found. Create one below!</ListGroup.Item>
                                )}
                            </ListGroup>
                        </Card>

                        <Card>
                            <Card.Header as="h5">
                                <PlusCircleFill className="me-2" />
                                Create New Ticket
                            </Card.Header>
                            <Card.Body>
                                <Form onSubmit={handleFormSubmit}>
                                    <Form.Group className="mb-3" controlId="formTicketTitle">
                                        <Form.Label>Title</Form.Label>
                                        <Form.Control type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Enter ticket title" required />
                                    </Form.Group>
                                    <Form.Group className="mb-3" controlId="formTicketDescription">
                                        <Form.Label>Description</Form.Label>
                                        <Form.Control as="textarea" rows={4} value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the issue in detail" required />
                                    </Form.Group>
                                    <Button variant="primary" type="submit" className="w-100">
                                        Submit Ticket
                                    </Button>
                                </Form>
                            </Card.Body>
                        </Card>
                    </Col>

                    {/* Right Column */}
                    <Col md={7}>
                        <Card>
                            <Card.Header as="h5">Ticket Details</Card.Header>
                            <Card.Body style={{ minHeight: '530px' }}>
                                {selectedTicket ? (
                                    <div>
                                        <h3>{selectedTicket.title}</h3>
                                        <p><span className={`badge bg-${selectedTicket.status === 'Open' ? 'danger' : 'success'}`}>{selectedTicket.status}</span></p>
                                        <p>{selectedTicket.description}</p>
                                        <hr/>
                                        <div className="d-flex justify-content-between align-items-center">
                                            <div>
                                                <small className="text-muted">Created: {new Date(selectedTicket.createdAt).toLocaleString()}</small><br/>
                                                <small className="text-muted">SLA Deadline: {new Date(selectedTicket.slaDeadline).toLocaleString()}</small>
                                            </div>
                                            <Button variant="outline-danger" onClick={() => handleDelete(selectedTicket._id)}>
                                                <Trash className="me-2" /> Delete Ticket
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="d-flex align-items-center justify-content-center h-100 text-muted">
                                        <p>Select a ticket from the list to see its details.</p>
                                    </div>
                                )}
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Container>
        </>
    );
}

export default App;

