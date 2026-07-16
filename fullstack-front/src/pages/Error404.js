import React from 'react';
import { Link } from 'react-router-dom';

export default function Error404() {
  //simple err404 page w/ go back btn
  return (
    <div className="container text-center py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 border rounded shadow p-5">
          <h1 className="display-1 fw-bold text-danger">404</h1>
          <h2 className="mb-4">Page Not Found</h2>
          <p className="text-muted mb-4">
            The page you are looking for doesn't exist or has been moved.
          </p>
          <Link className="btn btn-primary" to="/">
            Go Back Home
          </Link>
        </div>
      </div>
    </div>
  );
}