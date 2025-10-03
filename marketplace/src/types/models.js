/**
 * @typedef {Object} User
 * @property {number} userId
 * @property {string} name
 * @property {string} surname
 * @property {string} [prophilePhoto]
 * @property {string} email
 * @property {string} password
 * @property {string} birthDate - ISO date string
 * @property {string} role - "USER", "ADMIN", or "CRITIC"
 * @property {boolean} verification
 */

/**
 * @typedef {Object} Author
 * @property {number} id
 * @property {string} name
 * @property {string} surname
 * @property {string} [bio]
 * @property {string} birthDate - ISO date string
 * @property {string} [deathDate] - ISO date string
 * @property {string} nationality
 * @property {string} birthPlace
 */

/**
 * @typedef {Object} Product
 * @property {number} productId
 * @property {string} productName
 * @property {string} description
 * @property {string} cathegory
 * @property {Author} author
 * @property {string} creationDate - ISO date string
 * @property {string} [technic]
 * @property {string} pictureState - "pending", "approved", "rejected"
 * @property {Image[]} [images]
 */

/**
 * @typedef {Object} Publication
 * @property {number} publicationId
 * @property {Product} product
 * @property {number} price
 * @property {boolean} state
 * @property {number} [discount]
 * @property {string} publicationDate - ISO date string
 * @property {string} publicationType
 * @property {Comment[]} [comments]
 */

/**
 * @typedef {Object} Image
 * @property {number} imageId
 * @property {string} imageUrl
 * @property {number} productId
 */

/**
 * @typedef {Object} Purchase
 * @property {number} purchaseId
 * @property {User} buyer
 * @property {number} totalAmount
 * @property {string} purchaseState
 * @property {string} mailingAddress
 * @property {string} date - ISO date string
 * @property {string} paymentMethod
 * @property {PurchaseDetail[]} [purchaseDetails]
 */

/**
 * @typedef {Object} PurchaseDetail
 * @property {number} purchaseDetailId
 * @property {number} purchaseId
 * @property {number} publicationId
 * @property {number} amount
 * @property {number} unitPrice
 */

/**
 * @typedef {Object} Comment
 * @property {number} commentId
 * @property {number} publicationId
 * @property {string} description
 * @property {string} commentDate - ISO date string
 * @property {User} user
 */

/**
 * @typedef {Object} Favourite
 * @property {number} favouriteId
 * @property {number} userId
 * @property {number} publicationId
 */

/**
 * @typedef {Object} Inventory
 * @property {number} inventoryId
 * @property {number} userId
 * @property {number} productId
 * @property {number} stock
 */

/**
 * @typedef {Object} Verification
 * @property {number} verificationId
 * @property {Product} product
 * @property {User} critic
 * @property {string} status
 * @property {string} verificationDate - ISO date string
 * @property {string} [description]
 */

/**
 * @typedef {Object} CartItem
 * @property {number} publicationId
 * @property {Publication} publication
 * @property {number} quantity
 * @property {number} price
 */

/**
 * @typedef {Object} Cart
 * @property {CartItem[]} items
 * @property {number} total
 * @property {number} itemCount
 */

/**
 * @typedef {Object} RegisterRequest
 * @property {string} name
 * @property {string} surname
 * @property {string} [prophilePhoto]
 * @property {string} email
 * @property {string} password
 * @property {string} birthDate - ISO date string
 * @property {string} role - "USER", "ADMIN", or "CRITIC"
 * @property {boolean} verification
 */

/**
 * @typedef {Object} AuthenticationRequest
 * @property {string} email
 * @property {string} password
 */

/**
 * @typedef {Object} AuthenticationResponse
 * @property {string} access_token
 */

export {}
