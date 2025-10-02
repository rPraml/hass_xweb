nxi = $.klass({
	host: 'http://192.168.10.112',
	username : 'admin',
	keepMenuOpen: false,
	session : false,
	pageData : false,
	pageObject : false,
	registerHandle : false,
	pageChanged : function(pageObject) { LOG.error('pageChanged event not implemented!') },
	statusChanged : function(pageObject) { LOG.error('statusChanged event not implemented!') },
	sessionExpired : function() {  LOG.error('session expired!') },
	layoutChanged : function() { },
	init: function( host, debugMode) {
		
		this.host = host;
		this.debugMode = debugMode;
		jQuery.support.cors = true;
		
		thisElem = this;
		$.ajaxPrefilter( function( options, originalOptions, jqXHR ) {
			
			var url = originalOptions.url;
			if (originalOptions && originalOptions.data) {
				var params = '';
				jQuery.each(originalOptions.data, function(param, value) {
					if (params == '') {
						params = '?' + param +"=" + value;
					} else {
						params = params + "&" + param +"=" + value;
					}
				});
				url = url + params;
			}
			if (thisElem.debugMode) {
				LOG.warning(url);
				options.url = 'proxy.php?url=' + encodeURIComponent(url);
				LOG.warning(originalOptions);
			}
		});
		
		
		jQuery(window).hashchange(function() {
			thisElem._loadPage( thisElem._getPageHash() );
			LOG.log('hashchange: ' + thisElem._getPageHash());
		});
		
		var initDisplayMode = function() {
			$(document).find('.value-container').unbind('click').click(function() {
				var p = $(this).parent();
				while(!p.hasClass("node")) p = p.parent();
				var node = thisElem.getNode(p.attr('id'));
				if(node) node.setFullscreenMode(!node.isFullscreenMode());
			});
			var page = thisElem._getCurrentPage();
			if(!page) return;
			if(page.layout == "absolute") {
				if (!jQuery('body').hasClass(nxi.settings.layoutFloatClass)) {
					jQuery('body').removeClass(nxi.settings.layoutListClass);
					jQuery('body').addClass(nxi.settings.layoutFloatClass);
					thisElem.layoutChanged();
				}
			} else if(page.layout == "vertical") {
				if ( !jQuery('body').hasClass(nxi.settings.layoutListClass) ) {
					jQuery('body').addClass(nxi.settings.layoutListClass);
					jQuery('body').removeClass(nxi.settings.layoutFloatClass);
					thisElem.layoutChanged();
				}
			} else {//if(page.layout == "automatic") {
				var width = jQuery(window).width();
				if (width <= nxi.settings.screenMaxWidthListMode) {
					if ( !jQuery('body').hasClass(nxi.settings.layoutListClass) ) {
						jQuery('body').addClass(nxi.settings.layoutListClass);
						jQuery('body').removeClass(nxi.settings.layoutFloatClass);
						thisElem.layoutChanged();
					}
				} else {
					if (!jQuery('body').hasClass(nxi.settings.layoutFloatClass)) {
						jQuery('body').removeClass(nxi.settings.layoutListClass);
						jQuery('body').addClass(nxi.settings.layoutFloatClass);
						thisElem.layoutChanged();
					}
				}
			}
			
			if ((page.layoutHorizontal == "vertical") || (page.pageType == "webpage")) {
				jQuery('#nodes').removeClass('multicolumn');
			} else {
				jQuery('#nodes').addClass('multicolumn');
			}
		}
		jQuery(window).resize(function() {
			initDisplayMode();
		});
		initDisplayMode();
		
	},
	login : function(username, password, callback) {
		if (!this.session) {
			var thisElem = this;
			var urlpart;
			this.username = username;
			var u = $.jStorage.get("username");
			if(u && u == username) {
				urlpart = $.jStorage.get("urlpart");
			}
			else {
				var nonce = new Date().getTime();
				var urlpart = '/nxi/' + nonce + '/login/' + this.username + '/' + md5(nonce + this.username + password);
			}
			
			var jqxhr = jQuery.ajax({ 
				url : this.host + urlpart,
				async : true,
				timeout: 3000,
				cache : false,
				dataType : "xml"
			})
			.done(function(data) { 
				LOG.log('--login response xml--');
				LOG.log(data);
				var dataObj = jQuery.xml2json(data);
				LOG.log('--login response obj--');
				LOG.log(dataObj);
				
				if (parseInt(dataObj.status) == 0) {
					$.jStorage.set("username", username);
					$.jStorage.set("urlpart", urlpart);
					thisElem.session = dataObj;
					callback(true);
				} else {
					thisElem.session	= false;
					LOG.error("--login failed--");
					callback(false);
				}
			})
			.fail(function(jqXHR, textStatus) { 
				LOG.error("--login error--");
				LOG.error(jqXHR);
				LOG.error(textStatus);
				callback(false);
			});
		}
	},
	logout : function(callback) {
		var thisElement = this;
		if (this.session && this.session.login) {
			
			var url =  this.host + '/nxi/' + this.session.login.token + '/logout';
			
			LOG.log('--logout url --');
			LOG.log(url);
			
			var jqxhr = jQuery.ajax({ 
				url : url,
				async : false,
				cache : false,
				dataType : "xml"
			})
			.done(function(data) { 
				LOG.log('--logout response xml--');
				LOG.log(data);
				var dataObj = jQuery.xml2json(data);
				LOG.log('--logout response obj--');
				LOG.log(dataObj);
				
				if (parseInt(dataObj.status) == 0) {
					thisElement.session = false;
					callback(true);
				} else {
					LOG.error("--logout failed--");
					callback(false);
				}
			})
			.fail(function(jqXHR, textStatus) { 
				LOG.error("--login error--");
				LOG.error(jqXHR);
				LOG.error(textStatus);
				callback(false);
			});
		} else {
			LOG.warning('logout, invalid session!');
			callback(false);
		}
	},
	getUserLanguage : function() {
		var lang = 'en';
		if (this.session && this.session.login && this.session.login.lang) {
			lang = this.session.login.lang;
		}
		return lang;
	},
	readPage: function(pageuid, callback) {
		
		if (this.session && this.session.login) {
			
			var url =  this.host + '/nxi/' + this.session.login.token + '/read/page';
			if (pageuid != false) {
				url = url + '/' + pageuid;
			}
			
			LOG.log('--readPage url --');
			LOG.log(url);
			
			var thisElem = this;
			
			var jqxhr = jQuery.ajax({ 
				url : url,
				async : true,
				cache : false,
				dataType : "xml"
			})
			.done(function(data) { 
				LOG.log('--readPage response xml--');
				LOG.log(data);
				var dataObj = jQuery.xml2json(data);
				LOG.log('--readPage response obj--');
				LOG.log(dataObj);

				if (parseInt(dataObj.status) == 0) {
					callback(dataObj.page);
				} else {
					LOG.error("--readPage error--");
					LOG.error(dataObj.text);
					callback(false);
				}
			})
			.fail(function(jqXHR, textStatus) { 
				LOG.error("--readPage error--");
				LOG.error(jqXHR);
				LOG.error(textStatus);
				callback(false);
			});
		} else {
			LOG.warning('readPage, invalid session!');
			callback(false);
		}
		
	},
	readType: function(identifier, nodeuid, callback) {
		
		if (this.session && this.session.login) {
			
			var url =  this.host + '/nxi/' + this.session.login.token + '/read/type';
			if (identifier != false) {
				url = url + '/' + identifier;
				if (nodeuid != false) {
					url = url + '/' + nodeuid;
				}
			}
			
			LOG.log('--readType url --');
			LOG.log(url);
			
			var jqxhr = jQuery.ajax({ 
				url : url,
				async : true,
				cache : false,
				dataType : "xml"
			})
			.done(function(data) { 
				LOG.log('--readType response xml--');
				LOG.log(data);
				var dataObj = jQuery.xml2json(data);
				LOG.log('--readType response obj--');
				LOG.log(dataObj);

				if (parseInt(dataObj.status) == 0) {
					callback(dataObj.type);
				} else {
					LOG.error("--readType error--");
					LOG.error(dataObj.text);
					callback(false);
				}
			})
			.fail(function(jqXHR, textStatus) { 
				LOG.error("--readType error--");
				LOG.error(jqXHR);
				LOG.error(textStatus);
				callback(false);
			});
		} else {
			LOG.warning('readType, invalid session!');
			callback(false);
		}
		
	},
	readObject: function(nodeuid, status, callback) {
		
		if (this.session && this.session.login) {
			
			var url =  this.host + '/nxi/' + this.session.login.token + '/read/' + nodeuid;
			if (status != false) {
				url = url + '/' + status;
			}
			
			LOG.log('--readObject url --');
			LOG.log(url);
			
			var jqxhr = jQuery.ajax({ 
				url : url,
				async : true,
				cache : false,
				dataType : "xml"
			})
			.done(function(data) { 
				LOG.log('--readObject response xml--');
				LOG.log(data);
				var dataObj = jQuery.xml2json(data);
				LOG.log('--readObject response obj--');
				LOG.log(dataObj);

				if (parseInt(dataObj.status) == 0) {
					callback(dataObj.obj);
				} else {
					LOG.error("--readObject error--");
					LOG.error(dataObj.text);
					callback(false);
				}
			})
			.fail(function(jqXHR, textStatus) { 
				LOG.error("--readObject error--");
				LOG.error(jqXHR);
				LOG.error(textStatus);
				callback(false);
			});
		} else {
			LOG.warning('readObject, invalid session!');
			callback(false);
		}
		
	},
	writeObject: function(nodeuid, event, params, callback) {
		var thisElement = this;
		if (this.session && this.session.login) {
			
			var url =  this.host + '/nxi/' + this.session.login.token + '/write/' + nodeuid + '/' + event;
			
			LOG.log('--writeObject url --');
			LOG.log(url);
			LOG.log('--params --');
			LOG.log(params);
			
			var jqxhr = jQuery.ajax({ 
				url : url,
				async : true,
				data : params,
				cache : false,
				type: "POST",
				dataType : "xml"
			})
			.done(function(data) { 
				LOG.log('--writeObject response xml--');
				LOG.log(data);
				var dataObj = jQuery.xml2json(data);
				LOG.log('--writeObject response obj--');
				LOG.log(dataObj);

				if (parseInt(dataObj.status) == 0) {
					callback(true);
				} else {
					LOG.error("--writeObject error--");
					LOG.error(dataObj.text);
					thisElement.sessionExpired();
					callback(-1);
				}
			})
			.fail(function(jqXHR, textStatus) { 
				LOG.error("--writeObject error--");
				LOG.error(jqXHR);
				LOG.error(textStatus);
				callback(false);
			});
		} else {
			LOG.warning('writeObject, invalid session!');
			callback(false);
		}
		
	},
	register: function(uidArray, callback) {
		
		if (this.session && this.session.login) {
			
			this.unRegister();
			
			var thisElem = this;
			
			var url =  this.host + '/nxi/' + this.session.login.token + '/register';
			
			LOG.log('--register url --');
			LOG.log(url);
			
			var jqxhr = jQuery.ajax({ 
				url : url,
				data: {
					'uids' : uidArray.join(),
					'override' : false
				},
				async : true,
				cache : false,
				dataType : "xml"
			})
			.done(function(data) { 
				LOG.log('--register response xml--');
				LOG.log(data);
				var dataObj = jQuery.xml2json(data);
				LOG.log('--register response obj--');
				LOG.log(dataObj);

				if (parseInt(dataObj.status) == 0) {
					thisElem.registerHandle = dataObj.register.handle;
					callback(dataObj.register);
				} else {
					thisElem.registerHandle = false;
					LOG.error("--register error--");
					LOG.error(dataObj.text);
					callback(false);
				}
			})
			.fail(function(jqXHR, textStatus) { 
				thisElem.registerHandle = false;
				LOG.error("--register error--");
				LOG.error(jqXHR);
				LOG.error(textStatus);
				callback(false);
			});
		} else {
			thisElem.registerHandle = false;
			LOG.warning('register, invalid session!');
			callback(false);
		}
		
	},
	unRegister: function(callback) {
		
		if (this.registerHandle) {
			if (this.session && this.session.login) {

				var url =  this.host + '/nxi/' + this.session.login.token + '/unregister/' + this.registerHandle;

				LOG.log('--unregister url --');
				LOG.log(url);

				var jqxhr = jQuery.ajax({ 
					url : url,
					async : false,
					cache : false,
					dataType : "xml"
				})
				.done(function(data) { 
					LOG.log('--unregister response xml--');
					LOG.log(data);
					var dataObj = jQuery.xml2json(data);
					LOG.log('--unregister response obj--');
					LOG.log(dataObj);

					if (parseInt(dataObj.status) == 0) {
						callback(dataObj.register);
					} else {
						LOG.error("--unregister error--");
						LOG.error(dataObj.text);
						callback(false);
					}
				})
				.fail(function(jqXHR, textStatus) { 
					LOG.error("--unregister error--");
					LOG.error(jqXHR);
					LOG.error(textStatus);
					callback(false);
				});
			} else {
				LOG.warning('unregister, invalid session!');
				callback(false);
			}
		}
	},
	update: function(handle, min, max, callback) {
		
		if (this.session && this.session.login) {
			
			var thisElem = this;
			
			var url =  this.host + '/nxi/' + this.session.login.token + '/update/' + handle;
			var data = {};
			if (min != false) {
				data['min'] = min;
			}
			if (max != false) {
				data['max'] = max;
			}
			
			LOG.log('--update url --');
			LOG.log(url);
			
			var jqxhr = jQuery.ajax({ 
				url : url,
				data: data,
				async : true,
				cache : false,
				dataType : "xml"
			})
			.done(function(data) { 
				LOG.log('--update response xml--');
				LOG.log(data);
				var dataObj = jQuery.xml2json(data);
				LOG.log('--update response obj--');
				LOG.log(dataObj);

				if (parseInt(dataObj.status) == 0) {
					if (dataObj.obj) {
						var nodes = [];
						
						var objects = [dataObj.obj];
						if (dataObj.obj instanceof Array) {
							objects = dataObj.obj;
						}
						
						jQuery.each(objects, function(index, obj) {
							if (obj && obj.uid) {
								var rootPage = thisElem.getPage();
								if (rootPage && rootPage.messagePot && rootPage.messagePot.getUid() == obj.uid) {
									rootPage.messagePot.updateNodeStatus(obj);
									rootPage.messagePot.updateNodeVisuals();
								} else {
									var node = thisElem.getNode(obj.uid);
									if (node) {
										node.updateNodeStatus(obj);
										if (jQuery(node.getSelector()).length > 0) {
											node.updateNodeVisuals();
										}
										nodes.push(node);
									} else if (obj.DISPLAY) {
										if(!thisElem.sawThisDisplay) thisElem.sawThisDisplay = [];
										if(thisElem.sawThisDisplay.indexOf(obj.uid) == -1) thisElem.sawThisDisplay.push(obj.uid);
										else {
											LOG.error('display: ' + obj.uid);
											var page = thisElem.findPage(null, obj.uid);
											LOG.error('display getPage finished: ' + page.toString());
											page.loadPage();
										}
									}
								}
							}
						});
					}
					callback(nodes);
				} else {
					LOG.error("--update error--");
					LOG.error(dataObj.text);
					callback(-1);
				}
			})
			.fail(function(jqXHR, textStatus) { 
				LOG.error("--update error--");
				LOG.error(jqXHR);
				LOG.error(textStatus);
				callback(false);
			});
		} else {
			LOG.warning('update, invalid session!');
			callback(false);
		}
		
	},
	initData : function(callback) {
		var thisElem = this;
		this.readPage(false, function(pageData) {
			if (pageData) {
				thisElem.pageData = pageData;
				thisElem.pageObject = new Page(pageData, thisElem);
			} else {
				LOG.error("can't init page data.");
			}
			callback(pageData ? true : false);
			thisElem._registerNotifications();
		});
	},
	setPage : function(path) { // if path = false to set first page
		var hash;
		if (path) {
			/*hash = jQuery.trim(this._getPageHash());
			if (hash!="") {
				hash = hash + "/";
			}
			hash = hash + path;*/
			hash = path;
		} else {
			hash = jQuery.trim(this._getPageHash());
			if (hash == "") {
				hash = this.pageData.uid;
			}
		}
		
		var newHash = '#' + hash
		
		if (location.hash == newHash) {
			this._loadPage( this._getPageHash() );
		} else {
			contentLayouts.backgroundDimension = null;
			location.hash = newHash;
		}
		
	},
	resetCurrentPage : function() {
		this.setPage( this._getCurrentPage().getPagePath() );
	},
	setParentPage : function() {
		var path = '';
		var hash = jQuery.trim(this._getPageHash());
		var pathArray = hash.split("/");
		if (pathArray && pathArray.length > 1) {
			path = pathArray.splice(0,pathArray.length-1).join('/');
			location.hash = '#' + path;
			return true;
		}
		return false;
	},
	getNode : function(uid) {
		var _nodes = Page.getAllNodes();
		return _nodes[uid];
	},
	getNodeByRefuid: function(refUid) {
		var n = Page.allObjects;
		var nu = $.grep(n, function(obj, index) {
			return obj.node.getRefUid() == refUid;
		});
		if(nu.length == 1) return nu[0].node;
	},
	_getPageHash : function() {
		var hash = location.hash;
		var pageHash = thisElem.pagePath =  hash.substr(1);
		return pageHash;
	},
	getPage : function(path) {
		if (this.pageObject) {
			var currentPage = this.pageObject;
			if (path) {
				var pathArray = path.split("/");
				jQuery.each(pathArray, function(index, pageUid) {
					if (currentPage.pages) {
						jQuery.each(currentPage.pages, function(index, tmpPage) {
							if (tmpPage.uid == pageUid) {
								currentPage = tmpPage;
							}	 
						});
					}
				});
			}
			return currentPage;
		}
		return false;
	},
	findPage : function(parentPage, pageUid) {
		if (parentPage == null) {
			LOG.error("findPage - root");
			parentPage = this.pageObject;
		}
		LOG.error("findPage(" + parentPage.name + ' - ' + pageUid + ")");
		var result = null;
		if (parentPage != null) {
			if (parentPage.uid == pageUid) {
				LOG.error("found: parentPage.name");
				return parentPage;
			}
			if (parentPage.pages) {
				jQuery.each(parentPage.pages, function(index, tmpPage) {
					var foundPage = thisElem.findPage(tmpPage, pageUid);
					if (foundPage != null) {
						LOG.error("found Page in  " + parentPage.name);
						result = foundPage;
						return result;
					}
				});
			}
		}
		if (result == null) {
			LOG.error("not Found in " + parentPage.name);
		}
		return result;
	},
	_getCurrentPage : function() {
		var path = jQuery.trim(this._getPageHash());
		return this.getPage(path);
	},
	_loadPage : function(path) { 
		var page = this.getPage(path);
		if (page) {
			this.pageChanged(page);
		} else {
			LOG.error("can't load page with path: " + path);
		}
	},
	_registerNotifications: function() {
		thisElem = this;
		api.register(Page.getAllUids(), function(response) {
			LOG.log("--register response--");
			LOG.log(response);
			if (response && jQuery.trim(response.handle) != "") {
				thisElem._updateNotification(response.handle);
			}

		});
	},
	_updateNotification : function(handle){
		LOG.log("--update handle--");
		LOG.log(handle);
		
		thisElem = this;
		api.update(handle, 1000, 2000, function(response) {
			LOG.log("--update response--");
			LOG.log(response);
			if (response == -1) {
				api.sessionExpired();
			} else if (!response) {
				setTimeout(function() {
					thisElem._updateNotification(handle);
				},1000);
				//api.sessionExpired();
			} else {
				if (response.length > 0) {
					thisElem.statusChanged(response);	
				}
				thisElem._updateNotification(handle);
			}
		});
	},
	_klass: {  // static class variables
		settings : {
			screenMaxWidthListMode : 770,
			layoutFloatClass : 'layout-float',
			layoutListClass : 'layout-list'
		},
		isLayoutListMode : function() {
			return jQuery('body').hasClass(nxi.settings.layoutListClass);
		},
		isLayoutFloatMode : function() {
			return jQuery('body').hasClass(nxi.settings.layoutFloatClass);
		},
		isLayoutMultiColumn : function() {
			return true;
		},
		browser : {
			isOldAnextTouchPanel: function() {
				return this.isAndroid()
				&& (/xtouch/gi).test(navigator.appVersion)
				&& (/2.3/g).test(navigator.appVersion)
			},
			isRetina : function() {
				return window.devicePixelRatio > 1 ? true : false;
			},
			isAndroid : function() {
				return (/android/gi).test(navigator.appVersion);
			},
			isIDevice : function() {
				return (/iphone|ipad/gi).test(navigator.appVersion);
			},
			isTouchPad : function() {
				return (/hp-tablet/gi).test(navigator.appVersion);
			},
			isMobile : function() {
				return this.isAndroid() || this.isIDevice();
			},
		    hasTouch : function() {
				return 'ontouchstart' in window && !this.isTouchPad;
			},
			hasIETouch : function() {
				return window.navigator.msPointerEnabled;
			},
		    hasTransform : function() {
				var dummyStyle = document.createElement('div').style;
				var vendor = (function () {
					var vendors = 't,webkitT,MozT,msT,OT'.split(','),
						t,
						i = 0,
						l = vendors.length;

					for ( ; i < l; i++ ) {
						t = vendors[i] + 'ransform';
						if ( t in dummyStyle ) {
							return vendors[i].substr(0, vendors[i].length - 1);
						}
					}

					return false;
				})();
				return vendor !== false;
			},
		}
	}
});
