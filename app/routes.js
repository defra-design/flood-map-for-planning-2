//
// For guidance on how to create routes see:
// https://prototype-kit.service.gov.uk/docs/create-routes
//

const govukPrototypeKit = require('govuk-prototype-kit')
const router = govukPrototypeKit.requests.setupRouter()
const fs = require('fs')
const path = require('path')

// Add your routes here

// Serve design history and design spec images/assets as static files
// This middleware only serves files with image extensions to avoid interfering with Nunjucks template rendering
router.use((req, res, next) => {
  const match = req.path.match(/^\/(design-history|design-spec)\/.*\.(png|jpg|jpeg|gif|svg|webp|css|js)$/i)
  if (match) {
    const section = match[1]
    const filePath = path.join(__dirname, 'views', req.path)

    // Security check to prevent directory traversal
    const resolvedPath = path.resolve(filePath)
    const viewsPath = path.resolve(path.join(__dirname, 'views', section))

    if (!resolvedPath.startsWith(viewsPath)) {
      return res.status(403).send('Forbidden')
    }

    // Check if file exists and serve it
    if (fs.existsSync(resolvedPath)) {
      res.sendFile(resolvedPath)
    } else {
      res.status(404).send('Not found')
    }
  } else {
    next()
  }
})

// all routes for FMFP with defra componant
router.use('/v3-3-0-1', require('./routes_v3-3-0-1'))
router.use('/v3-4-0-1', require('./routes_v3-4-0-1'))
router.use('/v3-4-0-2', require('./routes_v3-4-0-2'))
router.use('/v3-6-0-1', require('./routes_v3-6-0-1'))
router.use('/v3-6-0-2', require('./routes_v3-6-0-2'))
router.use('/v3-7-0-1', require('./routes_v3-7-0-1'))
router.use('/v3-7-0-2', require('./routes_v3-7-0-2'))
router.use('/v3-7-0-3', require('./routes_v3-7-0-3'))
router.use('/v3-8-0-0', require('./routes_v3-8-0-0'))
router.use('/v3-9-0-0', require('./routes_v3-9-0-0'))
router.use('/v3-10-0-0', require('./routes_v3-10-0-0'))

// set up route variable results page option
router.get('/results-a', function (req, res) {
  req.session.data = { resultsType: 'resultsA' }
  res.redirect('/' + folder + '/results')
})

// set up route variable about map page option
router.get('/about-map-b', function (req, res) {
  req.session.data = { floodZone: 'fz3', resultsType: 'resultsA', aboutMap: 'optionB' }
  res.redirect('/' + folder + '/start')
})

// set up route variable results page option
router.get('/results-b', function (req, res) {
  req.session.data = { resultsType: 'resultsB' }
  res.redirect('/' + folder + '/results')
})

// // set up route variable e2e fz1
// router.get('/fz1', function (req, res) {
// 	req.session.data = { floodZone: 'fz1', resultsType: 'resultsA' }
// 	res.redirect("/" + folder + "/start")
// })

// // set up route variable e2e fz2
// router.get('/fz2', function (req, res) {
// 	req.session.data = { floodZone: 'fz2', resultsType: 'resultsA' }
// 	res.redirect("/" + folder + "/start")
// })

// // set up route variable e2e fz3
// router.get('/fz3', function (req, res) {
// 	req.session.data = { floodZone: 'fz3', resultsType: 'resultsA' }
// 	res.redirect("/" + folder + "/start")
// })

// // set up route variable e2e fzd
// router.get('/fzd', function (req, res) {
// 	req.session.data = { floodZone: 'fzd', resultsType: 'resultsA' }
// 	res.redirect("/" + folder + "/start")
// })

// // Direct to map from location page when radios ==============================================================

// set up route variable location page option
// router.get('/skipLink', function (req, res) {
// 	req.session.data = { locationOption: 'skipLink' }
// 	res.redirect(`/start`)
// })

// // set up route variable location page option
// router.get('/radioOption', function (req, res) {
// 	req.session.data = { locationOption: 'radioLink' }
// 	res.redirect(`/start`)
// })

const authESRI = require('./esri-auth')
const authOS = require('./os-auth')

router.use((req, res, next) => {
  res.locals.env = process.env
  next()
})

// Errors are caught so a missing/invalid key returns a 500 instead of crashing the server
router.get('/esri-token', async (req, res, next) => {
  try {
    const response = await authESRI({
      clientId: process.env.ESRI_CLIENT_ID,
      clientSecret: process.env.ESRI_CLIENT_SECRET
    })
    res.json({ token: response })
  } catch (err) {
    console.error('ESRI token request failed (check ESRI_CLIENT_ID / ESRI_CLIENT_SECRET in .env):', err.message)
    res.status(500).json({ error: 'ESRI token request failed' })
  }
})

router.get('/os-token', async (req, res, next) => {
  try {
    const response = await authOS({
      clientId: process.env.OS_CLIENT_ID,
      clientSecret: process.env.OS_CLIENT_SECRET
    })
    res.send(response)
  } catch (err) {
    console.error('OS token request failed (check OS_CLIENT_ID / OS_CLIENT_SECRET in .env):', err.message)
    res.status(500).json({ error: 'OS token request failed' })
  }
})

router.get([
  '/styles/vts-tile.json',
  '/styles/open-tile.json',
  '/styles/OS_VTS_27700_Outdoor.json',
  '/styles/OS_VTS_27700_Open_Outdoor.json',
  '/styles/OS_VTS_27700_Dark.json',
  '/styles/OS_VTS_27700_Open_Dark.json',
  '/styles/polygon-default.json',
  '/styles/polygon-dark.json',
  '/styles/OS_VTS_27700_Open_Black_and_White.json',
  '/styles/OS_VTS_27700_Black_and_White.json'
], async (req, res, next) => {
  fs.readFile(path.resolve(__dirname, req.originalUrl.substring(1).split('?')[0]), (err, result) => {
    if (err) throw err
    const jsonData = JSON.parse(result)
    res.setHeader('Content-Type', 'application/json')
    res.json(jsonData)
  })
})

// V1 with full summary page (including climate change)
router.get('/v3-7-0-2', function (req, res) {
  req.session.data = { shapeType: 'valid' }
  res.redirect('/v3-7-0-2/start')
})

// V1 with full summary page (including climate change)
router.get('/v3-3-0-1', function (req, res) {
  req.session.data = { mapType: 'v1PdCC' }
  res.redirect('/v3-3-0-1/start')
})

// V2 with full summary page (including climate change)
router.get('/v3-4-0-1', function (req, res) {
  req.session.data = { mapType: 'v2PdCC' }
  res.redirect('/v3-4-0-1/map?cz=539418.1,285892,15.895717')
})

// V2 with full summary page (including climate change)
router.get('/v3-4-0-2', function (req, res) {
  req.session.data = { mapType: 'v2PdCC' }
  res.redirect('/v3-4-0-2/start')
})

// V3.5 with opacity slider
router.get('/v3-6-0-1', function (req, res) {
  req.session.data = { mapType: 'v2PdCC' }
  res.redirect('/v3-6-0-1/start')
})

// V3.5 with opacity slider
router.get('/v3-6-0-2', function (req, res) {
  req.session.data = { mapType: 'v2PdCC' }
  res.redirect('/v3-6-0-2/start')
})

// V3.5 with opacity slider
router.get('/v3-7-0-3', function (req, res) {
  req.session.data = { mapType: 'v2PdCC' }
  res.redirect('/v3-7-0-3/start')
})

// V8.0 with opacity slider
router.get('/v3-8-0-0', function (req, res) {
  req.session.data = { mapType: 'v2PdCC' }
  res.redirect('/v3-8-0-0/start')
})

module.exports = router
