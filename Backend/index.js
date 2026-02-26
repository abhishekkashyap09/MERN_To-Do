import express from 'express'
const app = express();
import { ObjectId } from 'mongodb';
import { MongoClient } from 'mongodb';
import path from 'path'

app.use(express.static(path.join(path.resolve(), 'public')))
const publicpath = path.resolve('public')
app.use(express.static(publicpath));

app.set('view engine', 'ejs')

const dbName = "ToDo_Project" 
const collectionName = "NodeProject"
const url = "mongodb://localhost:27017"
const client = new MongoClient(url)

const connection = async () => {
    const connect = await client.connect()
    return await connect.db(dbName)
}
app.use(express.urlencoded({ extended: false }))
   

app.get('/', async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.find().toArray();
    resp.render('list', {result})
});
app.get('/add', (req, resp) => {
    resp.render('add')

});
app.get('/update', (req, resp) => {
    resp.render('update')

});
app.post('/update', (req, resp) => {
    resp.redirect('/')

});

app.post('/add', async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = collection.insertOne(req.body)
    if (result) {
        resp.redirect('/')
    } else {
        resp.redirect('/add')
    }

});

app.get('/delete/:id', async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.deleteOne({ _id: new ObjectId(req.params.id) });
    if (result) {
        resp.redirect('/')
    } else {
        resp.add("/Some Error")
    }

});

app.get('/update/:id', async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.findOne({ _id: new ObjectId(req.params.id) });
    if (result) {
        resp.render('update',{result})
    } else {
        resp.add("/Some Error")
    }

});

app.post('/update/:id', async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const filter = {_id: new ObjectId(req.params.id)}
    const updateData = {$set:{title:req.body.title, description:req.body.description}}
    const result = await collection.updateOne(filter, updateData);
    if (result) {
        resp.redirect('/')
    } else {
        resp.add("/Some Error")
    }

});

app.post('/Multi-delete', async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const ids = req.body.checkTask;
    const idArray = Array.isArray(ids) ? ids :[ids];
    const ObjectIds = idArray.map(id=>new ObjectId(id));
    const result = await collection.deleteMany({_id: {$in:ObjectIds}});
    if (result) {
        resp.redirect('/')
    } else {
        resp.add("/Some Error")
    }
 resp.render('/')
}); 
app.listen(5000, () => {
    console.log('Server is running on port 5000');
});