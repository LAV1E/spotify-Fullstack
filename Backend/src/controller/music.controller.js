const musicModel =  require("../models/music.model")
const jwt =  require("jsonwebtoken")
const {uploadFile} = require("../services/storage.service")
const albumModel = require("../models/album.model")


async function createMusic(req,res) {
    
    console.log("Cookies:", req.cookies);
    const token = req.cookies.token

    if(!token){
        return res.status(401).json({message:"Unauthorized"})
    }

    try{
        const decoded = jwt.verify(token ,process.env.JWT_SECRET)
        if(decoded.role != "artist"){
            return res.status(403).json({message:"Forbidden , you don't have acces to create an music"})
        }
    

    const {title} = req.body
    const file =  req.file
    
    const result = await uploadFile(file.buffer.toString('base64'))

    const music = await musicModel.create({
        uri: result.url,
        title,
        artist: decoded.id
    })

    res.status(201).json({
        message:"Music created successfully",
        music:{
            id: music._id,
            uri: music.uri,
            title:music.title,
            artist:music.artist
        }
    })
    }catch(err){
        console.log(err)
        return res.status(401).json({message:"Unauthorized"})
    }
}

async function createAlbum(req,res) {
    const token =  req.cookies.token;

    if(!token){
        return res.status(401).json({message:"unauthorized"})
    }


    try{
        const decoded = jwt.verify(token,process.env.JWT_SECRET)

        if(decoded.role != "artist"){
            return res.status(403).json({message:"you don't have access to create an album"})
        }

        const {title ,musics} = req.body

        const album = await albumModel.create({
            title,
            artists:decoded.id,
            music:musics
        })
        
        res.status(201).json({
            message:"Album created successfully",
            album:{
                id:album._id,
                title:album.title,
                artist:album.artist,
                music:album.music
            }
        })
        
    }catch(err){
        console.log(err)
    }
}

async function getAllMusic(req ,res) {
     
    const musics = await musicModel.find().populate("artist" ,"username email")

    res.status(200).json({
        message:"Music fetched successfully",
        musics:musics,
    })
}

async function getAllAlbums(req,res) {

    const albums = await albumModel.find().select("title artists ").populate("artists" ,"username email")

    res.status(200).json({
        message:"Albums fetched successfully",
        albums:albums
    })
    

    
}

async function getAllAlbumsById(req,res) {
   // const albumId =  req.params.albumId
    const albumId = req.params.albumId;
     //console.log(req.params);
    const album = await albumModel.findById(albumId).populate("artists","username email").populate("music")

    return res.status(200).json({
        message:"Album fetche successfully",
        album:album
    })
}

module.exports =  {createMusic , createAlbum ,getAllMusic,getAllAlbums,getAllAlbumsById};