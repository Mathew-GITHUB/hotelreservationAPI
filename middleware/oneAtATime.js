// Handles POST and PATCH requests one after another, so two requests
// cannot book the same room or overwrite each other's data.
let queue = Promise.resolve();

function oneAtATime(req, res, next) {
  if (req.method === 'GET') return next();

  queue = queue.then(() => new Promise((done) => {
    if (res.destroyed) return done(); // client already left
    res.on('close', done);
    next();
  }));
}

module.exports = oneAtATime;
