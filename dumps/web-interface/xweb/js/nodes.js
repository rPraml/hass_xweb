/*
* Page class
*/
Page = $.klass({
	x: 1234,
	// constructor
	init: function( pageObject, delegate, parentP ) {
		
		this.parentPage = parentP ? parentP : false;
		
		this.anim = pageObject.anim;
		this.bgColor = pageObject.bgcolor;
		this.bgUrl = pageObject.bgurl;
		this.bgRetinaUrl = pageObject.retinabackground;
		this.bgCoverUrl = pageObject.coverpicture;
		this.iconUrl = pageObject.iconurl;
		this.ident = pageObject.ident;
		this.layout = pageObject.layout;
		this.layoutHorizontal = pageObject.layouthorizontal;
		this.viewablearea = pageObject.viewablearea;
		this.minHeight = pageObject.minheight; // deprecated
		this.name = pageObject.name;
		this.type = pageObject.type;
		this.uid = pageObject.uid;
		this.pageType = 'page';
		this.p = pageObject.password;
		this.pageSize = { width : 1024, height : 768 };
		if (!this.parentPage) { // root page
			if (pageObject.viewablearea && jQuery.trim(pageObject.viewablearea) != "") {
				var viewableareaArray = pageObject.viewablearea.split(";");
				var width = parseInt(viewableareaArray[0]);
				var height = parseInt(viewableareaArray[1]);
				if ( width > 0 && height > 0) {
					this.pageSize.width = width;
					this.pageSize.height = height;
				}
			}
			this.enableRearrange = eval(pageObject.enablerearrange);
			if(this.parentPage == false) delegate.keepMenuOpen = eval(pageObject.keepmenuopen);
			this.logoutEnabled = pageObject.enablelogout && eval(pageObject.enablelogout) == false ? false : true;
		} else {
			this.pageSize = Page.rootPage.pageSize;
			this.enableRearrange = Page.rootPage.enableRearrange;
			this.logoutEnabled = Page.rootPage.logoutEnabled;
		}
		
		this.delegate = delegate;
		
		this.objects = [];
		this.pages = [];
		
		this.messagePot = false;
		
		var thisElem = this;
		if (pageObject.obj) {
			
			var objects = [pageObject.obj];
			if (pageObject.obj instanceof Array) {
				objects = pageObject.obj;
			}
			
			jQuery.each(objects, function(index, obj) {
				if (obj && obj.uid) {

					LOG.log("----obj----");
					LOG.log(obj);

					var node = false;
					var type = obj.type;
					
					var typeArray =  type.split(':');
					if (typeArray && typeArray.length > 1) {
						type = typeArray[0];
					}
					
					if (type) {
						type = type.toLowerCase();
					}
					switch (type) {
					  case "v8tech.messagenode":
						node = new MessageNode(obj);
					    break;
					  case "v8tech.messagepot":
						var rootPage = thisElem.parentPage ? thisElem.delegate.getPage() : thisElem;
						rootPage.messagePot = new MessagePot(obj, delegate);
					    break;
					  case "v8tech.virtualswitch":
					    node = new VirtualSwitch(obj);
					    break;
					  case "v8tech.valve":
						node = new Valve(obj);
						break;
					  case "v8tech.actuators.digital":
					    node = new ActuatorDigital(obj, false);
					    break;
					  case "v8tech.groups.actuators.digital":
					    node = new ActuatorDigital(obj, true);
					    break;
					  case "v8tech.sequences.simplesequence":
					    node = new SimpleSequence(obj);
					    break;
					  case "v8tech.sequences.impulsesequence":
					    node = new ImpulseSequence(obj);
					    break;
					  case "v8tech.repeaternode":
					  case "an.dooropener":
					    node = new RepeaterNode(obj);
					    break;
					  case "v8tech.actuators.lights.light":
					    node = new NodeLight(obj, false);
					    break;
					  case "v8tech.groups.lightgroup":
					    node = new NodeLight(obj, true);
					    break;
					  case "v8tech.actuators.lights.dimlight":
						if ((!obj.url1) || (obj.url1.indexOf("?") == 0)) {
							node = new NodeDimLight(obj, false);
						} else {
							node = new NodeDimLightIcon(obj, false);
						}
					    break;
					  case "v8tech.groups.dimlightgroup":
					    node = new NodeDimLight(obj, true);
					    break;					
					  case "v8tech.nodes.hsv2rgb":
					    node = new RGBNode(obj);
					    break;					
					  case "v8tech.actuators.poweroutlet":
					    node = new PowerOutlet(obj, false);
						break;
					  case "v8tech.groups.actuators.poweroutlet":
					    node = new PowerOutlet(obj, true);
					    break;
					  case "v8tech.sensors.analogue" :
					    node = new AnalogSensor(obj);
						break;
					  case "v8tech.actuators.analogue" :
					    node = new AnalogActuator(obj);
						break;
					  case "v8tech.groups.actuators.analogue" :
					    node = new AnalogActuator(obj, true);
						break;						
					  case "v8tech.sensors.digital" :
				    	node = new DigitalSensor(obj);
						break;
   					  case "v8tech.sensors.tempsensor" :
					    node = new TempSensor(obj);
						break;
					  case "v8tech.camera" :
					    node = new Camera(obj);
						break;
					  case "v8tech.oldxml.page" :
					    node = new PageLink(obj);					
					    break;
					  case "an.nxiwebpage":
						node = new PageLink(obj);
						break;
					  case "v8tech.heatinglogic" :
					    node = new Heatinglogic(obj);
					    break;
					  case "v8tech.logics.continuousheatinglogic" :
					    node = new Heatinglogic(obj);
					    break;
					  case "an.contmodeheatinglogic" :
						    node = new Heatinglogic(obj);
						    break;
					  case "v8tech.actuators.motorized.blind" :
						node = new MotorizedBlind(obj, false);
						break;
					  case "v8tech.groups.blindgroup" :
						node = new MotorizedBlind(obj, true);
						break;
					  case "v8tech.actuators.motorized.sunblind" :
						node = new MotorizedSunblind(obj, false);
						break;
					  case "v8tech.groups.sunblindgroup" :
						node = new MotorizedSunblind(obj, true);
						break;
					  case "v8tech.actuators.motorized.screen" :
						node = new MotorizedScreen(obj);
						break;
					  case "v8tech.actuators.motorized.shutter" :
					    node = new MotorizedShutter(obj, false);
					    break;
					  case "v8tech.groups.shuttergroup" :
					    node = new MotorizedShutter(obj, true);
					    break;					
					  case "v8tech.actuators.motorized.window" :
						node = new MotorizedWindow(obj, false);
						break;
					  case "v8tech.groups.windowgroup" :
						node = new MotorizedWindow(obj, true);
						break;						
					  case "v8tech.actuators.motorized.curtain" :
						node = new MotorizedCurtain(obj, false);
						break;
					  case "v8tech.groups.curtaingroup" :
						node = new MotorizedCurtain(obj, true);
						break;
					  case "v8tech.schedule.advancedscheduler" :
						node = new SchedulerNode(obj);
						break;
					  case "an.sonosupnp" :
						node = new SonosNode(obj);
						break;
					  case "at.anext.ba.access":
						  node = new AccessNode(obj);
						  break;
					  default:
					  	if(extender[type]) {
					  		node = extender[type](obj);
					  		break;
					  	}
					    else node = new Node(obj);
					    break;
					}
					if (node) {
						node.delegate = delegate;
						node.page = thisElem;
						thisElem.objects.push(node);
						Page.allObjects.push({ node : thisElem.objects[thisElem.objects.length-1] , type : node.getType(), uid : node.getUid()});
					}
				}
			});
		}
		
		LOG.log("----page constructor, nodes----");
		LOG.log(this.objects);
		
		if (!parentP) {
//			Page.allPages.push(pageObject);  // ToDo: müsste falsch sein???
			Page.allPages.push(this);		// ToDo: müsste so gehören!!!
			Page.rootPage = this; 
		}
		
		if (pageObject.page) {
			
			if (!jQuery.isArray(pageObject.page)) {
				pageObject.page = [pageObject.page];
			}
			jQuery.each(pageObject.page, function(index, page) {
				if (page && page.uid) {
					LOG.log("----page----");
					LOG.log(page);
					
					var pageObject;
					
					switch (page.ident) {
					  case "an.nxiwebpage":
					    pageObject = new WebPage(page, delegate, thisElem);
					    break;
					  default:
					    pageObject = new Page(page, delegate, thisElem);
					    break;
					}
					thisElem.pages.push(pageObject);
					Page.allPages.push(pageObject);
				}
			});
		}
	},
	pRequired : function() {
		if (this.p && jQuery.trim(this.p) && jQuery.trim(this.p).length > 0) {
			if (this.lastPCheck && (this.lastPCheck.getTime() + 60000 ) > new Date().getTime() ) {
				return false;
			} else {
				return true;
			}
		}
		return false;
	},
	checkP : function(p) {
		if (this.pRequired()) {
			if ( jQuery.trim(this.p) == p ) {
				this.lastPCheck = new Date();
				return true;
			} else {
				return false;
			}
		} else {
			return true;
		}
	},
	getPagePath : function() {
		var page = this;
		var path = '';
	   	while(page != false) {
			if (path != '') {
	  			path = path + '/';
			}
			path = path + page.uid;
			page = page.parentPage;
		}
		
		path = path.split('/').reverse().join('/');
		if (!path.indexOf('/')) {
			path = '#';
		}
		return path;
	},
	loadPage: function() {
		this.delegate.setPage(this.getPagePath());
	},
	getPageIconCss : function() {
		var css = {};
		var iconUrl = this.iconUrl;
		if(!iconUrl) iconUrl = "/icons_orig/1001.png";
		if (iconUrl && jQuery.trim(iconUrl) != "") {
			if (nxi.browser.isRetina()) {
				var retinaBackground = iconUrl.substring(0,iconUrl.length-4) + '@2x.png';
				css['background-image'] = 'url(' + this.delegate.host + retinaBackground + ')';
			} else {
				css['background-image'] = 'url(' + this.delegate.host + iconUrl + ')';
			}
		} else {
			css['background-image'] = 'none';
		}
		
		if (nxi.browser.isRetina()) {
			css['background-size'] = '100%';
		} else {
			css['background-size'] = 'auto';			
		}
		return css;
	},
	getPageBackgroundCss : function() {
		var css = {};
		
		var backgroundUrl = this.bgUrl;
		var retinaBackground = this.bgRetinaUrl;
		var retina = nxi.browser.isRetina() && retinaBackground && jQuery.trim(backgroundUrl) != "";
		
		if (backgroundUrl && jQuery.trim(backgroundUrl) != "") {
			if (retina) {
				css['background-image'] = 'url(' + this.delegate.host + retinaBackground + ')';
			} else {
				css['background-image'] = 'url(' + this.delegate.host + backgroundUrl + ')';
			}
		} else {
			css['background-image'] = 'none';
		}
		
		if (retina) {
			css['background-size'] = '100%';
		} else {
			css['background-size'] = 'auto';			
		}
		return css;
	},
	getPageCoverBackgroundCss : function() {
		var css = {};
		var coverUrl = this.bgCoverUrl;
		if (coverUrl && jQuery.trim(coverUrl) != "") {
			css['background-image'] = 'url(' + this.delegate.host + coverUrl + ')';
		} else {
			css['background-image'] = 'none';
		}
		return css;
	},
	toString: function() {
		return "Page: " + this.name + ", Uid: " + this.uid;
	},
	_klass: {
		rootPage : false,
		allObjects : [],
		allPages : [],
		getAllUids : function() {
			var uidArray = [];
			jQuery.each( Page.allObjects, function(index, obj){
				if (obj && obj.node && obj.node.getUid()) {
					uidArray.push(obj.node.getUid());
				}
			});
			jQuery.each(Page.allPages, function(index, page) {
				uidArray.push(page.uid);
			});
			if (this.rootPage && this.rootPage.messagePot) {
				uidArray.push(this.rootPage.messagePot.getUid());
			}
			
			return uidArray;
		},
		getAllNodes : function() {
			var _nodes = [];
			jQuery.each(Page.allObjects, function(index, obj) {
				var page = obj.node.page;
				var path = '';
			   	while(page != false) {
					if (path != '') {
			  			path = path + '/';
					}
					path = path + page.uid;
					path = path.split('/').reverse().join('/');

					page = page.parentPage;
				}
				if (obj && obj.node) {
					// LOG.log(path + ' = ' + obj.node.getUid());
					_nodes[obj.node.getUid()] = obj.node;
				}
			});
			return _nodes;
		},
		getNode : function(uid) {
			var _nodes = this.getAllNodes();
			return _nodes[uid];
		},
		getPage : function(uid) {
			var _page = false;
			jQuery.each(Page.allPages, function(index, page) {
				if (page.uid === uid) {
					_page = page;
					return false;
				}
			});
			return _page;
		}
	}
});

/*
 * WebPage class
 */
WebPage = $.klass(Page, {
	// constructor
	init: function( pageObject, delegate, parentP ) {
		this._super( arguments, pageObject, delegate, parentP);
		this.url = pageObject.url;
		this.pageType = pageObject.pagetype;
	},
	// create ui elements
	initUI : function() { 
		IS_IPAD = navigator.userAgent.match(/iPad/i) != null;
		IS_IPHONE = (navigator.userAgent.match(/iPhone/i) != null) || (navigator.userAgent.match(/iPod/i) != null);
		
		var frame = $('<iframe />').attr('src', this.url);
		frame.css('z-index', '99999');
		var nodeElement = jQuery('<div>').addClass('node').addClass('webpage').attr('id', this.uid)
		.append(frame);
		if (IS_IPHONE || IS_IPAD) {
			nodeElement.css("overflow", "scroll");
		}
		
		// 2015-04-29 MerkHu - use hack to set height of content not only for
		// windows
		// to show the WebPage in the correct height
// if(navigator.appVersion.indexOf("indows") != -1) {
			var height = $('#content').height() - 2;
		//	frame.css("height", height);
		frame.css("width", "100%");
		frame.css("height", "100%");
// } 	
		var currentClass = '';
		jQuery.each( this.type.split('.'), function(index, param){
			if (currentClass != "") {
				currentClass = currentClass + "-";
			}
			currentClass = currentClass + param.replace(/:/g,'_');
			nodeElement.addClass(currentClass);
		});

		return nodeElement;
	}
});


/*
 * base Node class
 */
Node = $.klass({
	// constructor
	init: function( nodeObject ) {
		this._nodeObject = nodeObject;
		this._nodeStatus = false;
		this.delegate = false;
		this.page = false;
		this.getName = function () {
			return this._nodeObject.name;
		}
		this.getUid = function () {
			return this._nodeObject.uid;
		}
		this.getRefUid = function() {
			return this._nodeObject.ref;
		}
		this.getType = function () {
			return this._nodeObject.type;
		}
		this.getLeft = function () {
			return this._nodeObject.left;
		}
		this.getTop = function () {
			return this._nodeObject.top;
		}
		this.getSelector = function() {
			return '#' + this.getUid();
		},
		
		this.setPosition = function(left, top) {
			this._nodeObject.left = left;
			this._nodeObject.top = top;
			this.fireEvent({ eventName : 'SETLEFTTOP', params : { left : left, top : top } }, true);
		}
		this.setPopupEnabled = function(enabled) {
			if (enabled) {
				jQuery(this.getSelector()).addClass('popup-enabled');
			} else {
				jQuery(this.getSelector()).removeClass('popup-enabled');
			}
		}
	},
	updateNodeStatus : function(statusObject) {
		this._nodeStatus = jQuery.extend(this._nodeStatus, {}, statusObject);
	},
	getNodeStatusValue : function(_status) {
		if (this._nodeStatus) {
			var status = this.getNodeStatusData(_status);
			if (jQuery.isArray(status)) {
				// console.log('status value is array : ' + _status);
				status = status[status.length-1];
			}
			if (status && jQuery.trim(status.value) != false) {
				switch (_status) {
				  case "ipchanged":
					return status.value;
				    break;
				  default:
				    return eval(status.value);
				    break;
				}
			}
			return null;
		}
	},
	getNodeStatusData : function(_status) {
		return eval('this._nodeStatus.'+_status);
	},
	// create ui elements
	initUI : function() {
		var obj = this;
		
		var statesContainer = jQuery('<div>').addClass('node-state')
		.append( jQuery('<span>').addClass('state-auto-on') )
		.append( jQuery('<span>').addClass('state-manual-off') )
		
		var popupButton = jQuery('<span>').addClass('popup-button').append( jQuery('<span>').addClass('icon') )
		.click(function(e){
			if (!obj.isFullscreenMode()) {
				obj.setFullscreenMode(true);
			} else {
				obj.setFullscreenMode(false);
			}
		});
		var nodeContent = jQuery('<div>').addClass('node-content')
		.append( jQuery('<div>').addClass('content').html('') )
		.append( jQuery('<div>').addClass('popup-content').html('') )
		.append( jQuery('<div>').addClass('node-footer').append(statesContainer))
		.append( popupButton );
		var nodeHeader = jQuery('<div>').addClass('node-header').html(obj.getName());
		var nodeElement = jQuery('<div>').addClass('node').attr('id', obj.getUid()).attr('refuid', obj.getRefUid())
		.append(nodeHeader)
		.append(nodeContent)
		.append( jQuery('<span>').addClass('clear') )
		
		var currentClass = '';
		jQuery.each( obj.getType().split('.'), function(index, param){
			if (currentClass != "") {
				currentClass = currentClass + "-";
			}
			currentClass = currentClass + param.replace(/:/g,'_');
			nodeElement.addClass(currentClass);
		});
		
		jQuery('#nodes').append(nodeElement);
		// obj.updateNodeVisuals();
		
		if (nxi.isLayoutFloatMode()) {
			if (obj._nodeObject.url1) {
				var params = this.getUrlVars(obj._nodeObject.url1);
				
				var color = params['header'];
				if (color) {
					nodeHeader.css('color', color);
				}
				var color = params['content'];
				if (color) {
					nodeContent.css('color', color);
					this.contentColor = color;
				}
				var color = params['background'];
				if (color) {
					nodeElement.css('background-color', color);
				}
			}
		} else {
			if (obj._nodeObject.url1) {
				var params = this.getUrlVars(obj._nodeObject.url1);
				var color = params['content'];
				if (color) {
					this.contentColor = color;
				}
			}
		}
		
		return nodeElement;
	},
	getUrlVars : function(url) {
	    var vars = {};
	    var parts = url.replace(/[?&]+([^=&]+)=([^&]*)/gi,    
	    function(m,key,value) {
	      vars[key] = value;
	    });
	    return vars;
	},
	// update ui elements
	updateNodeVisuals : function() {
		// not needed for base node class, override this method
		LOG.log('updateNodeVisuals..., name : ' + this.getName() );
	},
	// fire event with event object eg.: { eventName: 'ON', params : false }
	fireEvent : function(event, useRefUid) {
		
		jQuery(this.getSelector()).addClass("event-request-"+event.eventName);
		
		if (this.delegate) {
			var thisElement = this;
			var name = event.eventName;
			var params = event.params;
			this.delegate.writeObject(useRefUid ? this.getRefUid() : this.getUid(), name, params, function(response) {
				thisElement.eventCallback(name, params, response);
			});
		}
	},
	eventCallback: function(eventName, params, response) {
		jQuery(this.getSelector()).removeClass("event-request-"+eventName);
	},
	// read node type(eventlist and statuslist)
	readType : function(callback) {
		api.readType(this.getType(), false, function(response) {
			callback(response);
		});
	},
	setFullscreenMode : function(fullscreenMode) {
		
		var thisElem = this;
		
		var contentOverlay = '#content-overlay';
		
		if (fullscreenMode) {
			if (!this.isFullscreenMode()) {
				this.__isFullscreenMode = true;
				jQuery('body').addClass('fullscreen-mode');
				
				var nodeElem = jQuery(this.getSelector());
				var contentElement = nodeElem.find('.content');
				
				if (nxi.isLayoutFloatMode()) {
					
					nodeElem.css('z-index', '9999999').addClass('fullscreen');
					
					jQuery(contentOverlay).fadeIn().one('click', function() {
						thisElem.setFullscreenMode(false);
					});

					var defaultLeft, defaultTop;
					defaultLeft = parseInt(nodeElem.css('left'));
					defaultTop = parseInt(nodeElem.css('top'));

					jQuery(nodeElem).attr('defaultLeft' , defaultLeft);
					jQuery(nodeElem).attr('defaultTop' , defaultTop);

					//contentElement.find('.popup-content').show();
					jQuery(this.getSelector()).find('.popup-content').show();

					var newLeft, newTop;
					newLeft = ( jQuery('#content').width() - jQuery(nodeElem).outerWidth() ) / 2;
					newTop = ( jQuery('#content').height() - jQuery(nodeElem).outerHeight() ) / 2;
					var content = document.getElementById("content");
					newTop += -content.contentScroller.startY;
					newLeft += -content.contentScroller.startX;

					//jQuery(this.getSelector()).find('.popup-content').slideDown(400);
					nodeElem.animate({
						left : newLeft + 'px',
						top : newTop + 'px',
				  	}, {
						duration : 450
					});
					
					window.__node_fullscreen_object = thisElem;
					jQuery(window).on('resize', thisElem.__helperCenterNodeOnFullscreenMode);
				} else {
					nodeElem.addClass('fullscreen');
					jQuery(this.getSelector()).find('.popup-content').slideDown(400);
					
					var lastNode = jQuery('#nodes').children('.node').last();
					if (lastNode && lastNode.attr('id') == this.getUid() ) {
					
					}
					if (window.__contentScroller) {
						setTimeout(function(){ 
							window.__contentScroller.refresh();							
							var content = document.getElementById("content");
							var offsetTop = nodeElem[0].offsetTop;
							var offsetBottom = nodeElem[0].offsetTop + nodeElem[0].clientHeight;
							var viewTop = -content.contentScroller.startY;
							var viewBottom = viewTop + content.contentScroller.wrapperHeight;
							var diffY = 0;
							if (offsetBottom > viewBottom) {
								diffY = viewBottom - offsetBottom;
								viewTop = viewTop - diffY;
							}
							if (offsetTop < viewTop) {
								diffY -= offsetTop - viewTop;
							}
							if (diffY != 0) {
								content.contentScroller.scrollBy(0, diffY, 500);
							}
						}, 500);
					}
				}
				
			}
		} else {
			if (this.isFullscreenMode()) {
				this.__isFullscreenMode = false;
				
				jQuery('body').removeClass('fullscreen-mode');
				
				var nodeElem = jQuery(this.getSelector());
				var contentElement = nodeElem.find('.content');
				
				if (nxi.isLayoutFloatMode()) {
					
					nodeElem.css('z-index', '9999999').removeClass('fullscreen');
					
					jQuery(contentOverlay).fadeOut();
				
					jQuery(this.getSelector()).find('.popup-content').hide();
					nodeElem.animate({
						left : nodeElem.attr('defaultLeft') + 'px',
						top : nodeElem.attr('defaultTop') + 'px',
			  		}, {
						duration : 450,
						complete : function() {
							nodeElem.css({
								'z-index': 'auto'
							});
							thisElem.updateNodeVisuals();
						}
					});
				
					window.__node_fullscreen_object = false;
					jQuery(window).off('resize', thisElem.__helperCenterNodeOnFullscreenMode);
				} else {
					nodeElem.removeClass('fullscreen');
					jQuery(this.getSelector()).find('.popup-content').slideUp(400);
					/*
					 * var popupContent = nodeElem.find('.popup-content');
					 * popupContent.fadeTo(400,0.0, function() {
					 * nodeElem.removeClass('fullscreen'); popupContent.hide();
					 * });
					 */
					setTimeout(function(){ 
						if (window.__contentScroller) {
							window.__contentScroller.refresh();
						}
					}, 500);
				}
			}
		}
	},
	isFullscreenMode : function() {
		return this.__isFullscreenMode ? true : false;
	},
	centerNodeOnFullscreenMode : function() {
		
		var content = jQuery('#content');
		var nodeElem = jQuery('.node.fullscreen');
		
		var newLeft, newTop;
		newLeft = ( content.width() - nodeElem.outerWidth() ) / 2;
		newTop = ( content.height() - nodeElem.outerHeight() ) / 2;
		
		nodeElem.css({
			'left' : newLeft + 'px',
			'top' : newTop + 'px'
		});
		
	},
	toString: function() {
		return "Title: " + this.title + ", Uid: " + this.uid;
	},
	release : function() {
		if (this.isFullscreenMode()) {
			this.setFullscreenMode(false);
		}
	},
	__isFullscreenMode : false,
	__helperCenterNodeOnFullscreenMode : function() {
		if (window.__node_fullscreen_object) {
			window.__node_fullscreen_object.centerNodeOnFullscreenMode();
		}
	},
	_klass: {  // static class variables
		yepNope : function(selector, obj) {
			jQuery.each(obj, function(index, item){
				if (item.test) {
					if (jQuery(selector).hasClass(item.nope)) {
						jQuery(selector).removeClass(item.nope);
					}
					if (!jQuery(selector).hasClass(item.yep)) {
						jQuery(selector).addClass(item.yep);
					}
				} else {
					if (jQuery(selector).hasClass(item.yep)) {
						jQuery(selector).removeClass(item.yep);
					}
					if (!jQuery(selector).hasClass(item.nope)) {
						jQuery(selector).addClass(item.nope);
					}
				}
			});
		}
	}
});

AccessNode = $.klass(Node, {
	visibleNav: "",
	skipUpdate: false,
	nodeElement: false,
	initUI: function() {
		this.setPopupEnabled(true);
		var thisElement = this;
		this.nodeElement = this._super(arguments);
		var popup = this.nodeElement.find('.popup-content');
		this.nodeElement.find('.content').append(
			$('<span class="folders">').click(function() {
				if(popup.children('.folders').css("display") == "none") {
					thisElement.setFullscreenMode(true);
					popup.children().not('.folders').hide();
					popup.children('.folders').show();
				} else {
					popup.children().hide();
					thisElement.setFullscreenMode(false);
				}
			}),
			$('<span class="actions">').click(function() {
				if(popup.children('.actions').css("display") == "none") {
					thisElement.setFullscreenMode(true);
					popup.children().not('.actions').hide();
					popup.children('.actions').show();
				} else {
					popup.children().hide();
					thisElement.setFullscreenMode(false);
				} 
			}));
		return this.nodeElement;
	},
	
	updateNodeVisuals: function() {
		if(this.skipUpdate) {
			this.skipUpdate = false;
			return;
		}
		this._super( arguments);
		var thisElement = this;
		thisElement.nodeElement.find('.popup-content').empty();
		if(!(this.status_ACTIONS() && this.status_FOLDERS() && this.status_READERS())) return;
		this.addActionscreen();
		this.addFolderscreen();
		this.checkVisibleNav();
// this.logStatus();
	},
	
	logStatus: function() {
		//console.log("Actions");
		//console.log(this.status_ACTIONS());
		//console.log("Readers");
		//console.log(this.status_READERS());
		//console.log("Folders");
		//console.log(this.status_FOLDERS());
	},
	
	checkVisibleNav: function() {
		if(this.visibleNav != "") {
			var thisElement = this;
			var p = thisElement.nodeElement.find("." + thisElement.visibleNav).first().parent();
			var level = 0;
			var classes = p.attr('class').split(' ');
			for(var cc in classes) {
				if(classes[cc].length == 2
				&& !isNaN(classes[cc][1]))
				level = classes[cc][1];
			}
			var clicketiclick = [];
			do {
				if(p.hasClass("edit-area")) continue;
				var i = 0;
				var classes = p.attr('class').split(' ');
				for(var cc in classes) {
					if(classes[cc].length == 2
					&& !isNaN(classes[cc][1]))
					i = classes[cc][1];
				}
				if(i > level || clicketiclick[i]) continue;
				var c = p.children('.toggle-entry');
				if(!c.length) continue;
				clicketiclick[i] = c;
				if(p.hasClass("i0")) break;
			} while((p = p.prev()).length);			
			$.each(clicketiclick, function(i,c) { c.click(); });
			p.closest(".editscreen").show();
			this.setFullscreenMode(true);
			this.visibleNav = "";
		}
	},
	
	addActionscreen: function() {
		var thisElement = this;
		var actions = this.status_ACTIONS();
		var actionscreen = $('<table class="editscreen actions">');
		
		var getMissingKeys = function(action, folders, ret) {
			if(!folders) return getMissingKeys(action, thisElement.status_FOLDERS(), []);
			$.each(folders, function(i, folder) {
				ret = ret.concat($.grep(folder.keys, function(key, i) {
					return action.types.indexOf(key.type) != -1
					&& action.keys.indexOf(key.uid) == -1;
				}));
				if(action.types.indexOf("an.ekeyfingerprint") != -1) {
					$.each(folder.users, function(u, user) { 
						ret = ret.concat($.grep(user.keys, function(key, i) {
							return action.keys.indexOf(key.uid) == -1;
						}));
					});
				}
				if(folder.folders.length)
					ret = ret.concat(getMissingKeys(action, folder.folders, []));
			});
			return ret;
		}
		var keyNames = [];
		var getKeyName = function(keyuid, folders, path) {
			if(!folders) {
				if(keyNames[keyuid]) return keyNames[keyuid];
				try {
					getKeyName(keyuid, thisElement.status_FOLDERS(), "");
				} catch(e) {
					return e;
				}
				return keyuid + "(Name not found)";
			}
			for(var x=0;x<folders.length;x++) {
				var folder = folders[x];
				for(var y=0;y<folder.keys.length;y++) {
					if(folder.keys[y].uid == keyuid) {
						keyNames[keyuid] = path + folder.name + "/" + folder.keys[y].name;
						throw keyNames[keyuid];
					}
				}
				for(var y=0;y<folder.users.length;y++) {
					var user = folder.users[y];
					for(var z=0;z<user.keys.length;z++) {
						if(user.keys[z].uid == keyuid) {
							keyNames[keyuid] = path + user.name + "/" + user.keys[z].name;
							throw keyNames[keyuid];
						}
					}
				}
				getKeyName(keyuid, folder.folders, path + folder.name + "/");
			}
		};
		$.each(actions, function(i, action) {
			var addablekeys = [];
			$.each(getMissingKeys(action), function(ki, key) {
				addablekeys.push($('<tr class="tadd">').append($('<td>').css("padding-left",10)
					.html(getKeyName(key.uid)).click(function() {
					thisElement.visibleNav = action.authuid +"-"+ action.name.replace(" ", "-");
					thisElement.fireEvent({eventName: "addkeyaction", params: {
						authuid: action.authuid,
						action: action.name,
						uid: key.uid}});
				})).hide());
			});
			var removablekeys = [];
			$.each(action.keys, function(ki, keyuid) {
				removablekeys.push($('<tr>').append(
					$('<td>').css("padding-left",10).html(getKeyName(keyuid)),
					$('<td class="button delete">').click(function() {
						thisElement.visibleNav = action.authuid +"-"+ action.name.replace(" ", "-");
						thisElement.fireEvent({eventName: "removekeyaction", params: {
							authuid: action.authuid,
							action: action.name,
							uid: keyuid}});	
				})).hide());
			});

			actionscreen.append($('<tr class="actiongroup i0">').append(
				$('<td>').html(action.authname +": "+ action.name)
				.addClass('toggle-entry ' + action.authuid +"-"+ action.name.replace(" ", "-")).click(function() {
					var show = removablekeys.length && removablekeys[0].css('display') == "none";
					$.each($(this).parent().siblings(), function(i, elem) {
						var e = $(elem);
						if(!e.hasClass("actiongroup")) e.hide();
					});
					if(show) {
						thisElement.visibleNav = action.authuid +"-"+ action.name.replace(" ", "-");
						$.each(removablekeys, function(i, elem) { elem.show(); });
					}
				}),
				$(addablekeys.length ? '<td class="button learn">' : '<td class="button key">').click(function() {
					var show = addablekeys.length && addablekeys[0].css('display') == "none";
					$.each($(this).parent().siblings(), function(i, elem) {
						var e = $(elem);
						if(!e.hasClass("actiongroup")) e.hide();
					});
					if(show) {
						thisElement.visibleNav = action.authuid +"-"+ action.name.replace(" ", "-");
						$.each(addablekeys, function(i, elem) { elem.show(); });
					}
			})), addablekeys, removablekeys);
		});
		thisElement.nodeElement.find('.popup-content').append(actionscreen.hide());
	},
	
	addFolderscreen: function() {
		var thisElement = this;
		var folderscreen = $('<table class="editscreen folders">');
		$.each(this.status_FOLDERS(), function(i, folder) { folderscreen.append(thisElement.getFolderElement(folder)); });
		thisElement.nodeElement.find('.popup-content').append(folderscreen.hide());
	},
	
	getIclass: function(elem) {
		var classes = elem.attr('class').split(' ');
		for(var cc in classes) {
			if(classes[cc].length == 2
			&& !isNaN(classes[cc][1]))
			return classes[cc][1];
		}
		return -1;
	},

	makeMenuToggle: function(entity, indent) {
		var thisElement = this;
		var hideRows = function(allRows, hideEntries) {
			$.each(allRows, function(i, r) {
				var jr = $(r);
				if(jr.hasClass("edit-area")) {
					jr.hide();
					return true;
				}
				if(hideEntries && thisElement.getIclass(jr) > indent) jr.hide();
			});
		};
		
		return $('<tr>').addClass('i' + indent).append($('<td>').css('padding-left', indent*10)
				.html(entity.name).addClass('toggle-entry ' + entity.uid).click(function() {

			var p = $(this).parent();
			var pn = p.next().next().next();
			var show = pn.length && thisElement.getIclass(pn) > thisElement.getIclass(p) && pn.css('display') == 'none';
			
			hideRows(p.siblings(), true);

			if(show) {
				do {
					if(pn.hasClass("edit-area")) continue;
					var pni = thisElement.getIclass(pn);
					if(pni > indent + 1) continue;
					if(pni <= indent) break;
					pn.show();
				} while((pn = pn.next()).length);
			}
			var height = $.grep(p.siblings(), function(i,s) {
				return $(s).css('display') != 'none';
			}).length * 28;
			p.closest('editscreen').css('height', height);
		}),
		$('<td class="button edit">').click(function() {
			var p = $(this).parent();
			var editarea = p.next();
			var show = editarea.css('display') == "none";
			hideRows(p.siblings());
			if(show) editarea.show();
		}));
	},
	
	getFolderElement: function (folder, rows, indent) {
		var thisElement = this;
		if(!rows) {
			indent = 0;
			rows = [];
		}
		var menuToggle = this.makeMenuToggle(folder, indent).hide();
		menuToggle.children().first().prepend($('<img class="icon folder">'));	
		if(!indent) menuToggle.show();
		
		rows.push(menuToggle);
		[].push.apply(rows, thisElement.getEditArea(folder, "folder", indent))
		
		$.each(folder.folders, function(i, f) {
			thisElement.getFolderElement(f, rows, indent + 1);
		});
		$.each(folder.users, function(i, u) {
			thisElement.getUserElement(u, rows, indent + 1);
		});
		$.each(folder.keys, function(i, k) {
			thisElement.getKeyElement(k, rows, indent + 1);
		});
		return rows;
	},
	
	getUserElement: function(user, rows, indent) {
		var thisElement = this;
		var menuToggle = this.makeMenuToggle(user, indent).hide();
		menuToggle.children().first().prepend($('<img class="icon user">'));
		rows.push(menuToggle);
		[].push.apply(rows, thisElement.getEditArea(user, "user", indent));

		$.each(user.keys, function(i, k) {
			rows.push(thisElement.getKeyElement(k, rows, indent + 1));
		});
	},
	
	getKeyElement: function(key, rows, indent) {
		var thisElement = this;		
		
		var menuToggle = this.makeMenuToggle(key, indent).hide();
		menuToggle.children().first().prepend($('<img class="icon key">'));
		rows.push(menuToggle);
		[].push.apply(rows, thisElement.getEditArea(key, "key", indent));
		
		$.each($.grep(thisElement.status_ACTIONS(), function(action, i) {
				return action.types.indexOf(key.type) != -1;
			}), function(i, action) {
				thisElement.getActionElement(key.uid, key.name, action, rows, indent + 1);			
		});
	},
		
	getActionElement: function(keyuid, keyname, action, rows, indent) {
		var thisElement = this;
		var active = action.keys.indexOf(keyuid) != -1;
		rows.push($('<tr class="faction i' + indent +'">').append(
			$('<td>').css('padding-left', indent*10).html(action.authname + ": " + action.name),
			$('<td>').append(
				$('<input type="checkbox">').prop('checked', active).click(function() {
					thisElement.visibleNav = keyuid;
					thisElement.fireEvent({eventName: active ? "removekeyaction" : "addkeyaction",
					params: {authuid: action.authuid, "action": action.name, "uid": keyuid}});
			}))).hide());
	},

	getEditArea: function(elem, type, indent) {
		var thisElement = this;		
		var inputFunction;
		
		var hideInput = function() {
			thisElement.nodeElement.find("faction").hide();
			inputElement.parent().parent().hide();
			inputFunction = undefined;
		}
		
		var inputElement = $('<input type="text">').css('margin-left', indent*10).keypress(function(e) {
			if(e.which == 13) {
				inputFunction(inputElement.val());
				hideInput();
			}}).focusout(function(e) {
				hideInput();
			});
		var inputElementRow = $('<tr>').addClass("edit-area").append($('<td>').append(inputElement)).hide();
		var row = $('<tr>').addClass("edit-area").hide();
		
		row.append(
			$('<td class="button edit">').css('margin-left', indent*10).click(function() {
				inputFunction = function(name) {
					thisElement.visibleNav = elem.uid;
					thisElement.fireEvent({eventName: "rename", params: {"uid": elem.uid, "name": name}});
				}
				inputElementRow.show();
				inputElement.val(elem.name).focus();
			}));
		if(indent != 0) {
			row.append($('<td class="button delete">').click(function() {
				hideInput();
				var del = confirm(t("confirm delete"));
				if(del) {
					var getParentUid =  function(uid, folders) {
						if(!folders) var folders = thisElement.status_FOLDERS();
						for(var x=0;x<folders.length;x++) {
							var folder = folders[x];
							for(var y=0;y<folder.keys.length;y++) {
								if(folder.keys[y].uid == uid) return folder.uid;
							} for(var y=0;y<folder.users.length;y++) {
								var user = folder.users[y];
								if(user.uid == uid) return folder.uid;
								for(var z=0;z<user.keys.length;z++) {
									if(user.keys[z].uid == uid) return user.uid;
								}
							} for(var y=0;y<folder.folders.length;y++) {
								if(folder.folders[y].uid == uid) return folder.uid;
							}
							var pu = getParentUid(uid, folder.folders);
							if(pu != "") return pu;
						} return "";
					};
					thisElement.visibleNav = getParentUid(elem.uid);
					thisElement.fireEvent({eventName: "delete", params: {"uid": elem.uid}});
				}
			}));
		}
		if(indent != 0 && elem.type != "an.ekeyfingerprint") {
			row.append($('<td class="button move">').click(function() {
				hideInput();
				$.each(thisElement.nodeElement.find(".readerlist"), function(i,r) { r.remove(); });
					$(document).bind('click.removereaders', function() {
						$.each($(document).find(".readerlist"), function(i,r) { r.remove(); });
						$(document).unbind('click.removereaders');
					});
				var getMoveFolderList = function(original, indent) {
					var getAllFolders = function(original, folders, path, ret) {
						if(!folders) return getAllFolders(original, thisElement.status_FOLDERS(), "", []);
						for(var x=0;x<folders.length;x++) {
							if(folders[x].uid == original) continue;
							var subs = folders[x].folders;
							for(var y=0;y<subs.length;y++) {
								if(subs[y].uid == original) break;
							}
							var users = folders[x].users;
							for(var u=0;u<users.length;u++) {
								if(users[u].uid == original) break;
							}
							var keys = folders[x].keys;
							for(var z=0;z<keys.length;z++) {
								if(keys[z].uid == original) break;
							}
							if(y == subs.length && u == users.length && z == keys.length) ret.push(folders[x].uid +"-"+ path + folders[x].name);
							ret = getAllFolders(original, subs, path + folders[x].name + "/", ret);			
						}
						return ret;
					}
					var folderList = getAllFolders(original);
					var rows = [];
					$.each(folderList, function(i, f) {
						var split = f.split("-",2);
						rows.push($('<tr class="readerlist">').append($('<td>').css('padding-left', indent*10).html(split[1]).click(function() {
							thisElement.visibleNav = original;
							thisElement.fireEvent({eventName: "move", params: {uid: original, parentuid: split[0]}});
						})));
					});
					return rows;
				};
				var insertAfter = $(this).parent();
				$.each(getMoveFolderList(elem.uid, indent + 1), function(i,r) {
					r.insertAfter(insertAfter);
					insertAfter = r;
				});
				return false;
			}));
		}
		
		if(type == "key") return [row, inputElementRow];
		
		var getReaderlist = function(insertAfter, typeList) {
			 $.each(thisElement.nodeElement.find(".readerlist"), function(i,r) { r.remove(); });
				$(document).bind('click.removereaders', function() {
					$.each($(document).find(".readerlist"), function(i,r) { r.remove(); });
					$(document).unbind('click.removereaders');
				});
				
			var getReadersElement = function(types, uid, indent) {
				var rows = [];
				$.each(thisElement.status_READERS(), function(i, r) {
					if(types.indexOf(r.type) == -1) return true;
					rows.push($('<tr class="readerlist">').append($('<td>').css('padding-left', indent*10).html(r.name).click(function() {
						if(r.type == "v8tech.serial.phg1685.slave"
						|| r.type == "at.anext.ba.tcscodelock.module") {
							thisElement.visibleNav = uid;
							thisElement.skipUpdate = true;
							thisElement.fireEvent({eventName: 'learn', params: {
								type: r.type,
								readeruid: r.uid,
								parentuid: uid,
							}});
						}
						else if(types[0] == "an.ekeyfingerprint") {
							var fingerpicker = $('<div class="fingerpicker">').css({
								'top': (thisElement.nodeElement.offset().top + $('#content').scrollTop() + 10) + 'px',
								'left': ($(this).offset().left + $('#content').scrollLeft() - 10) + 'px'});
							var order = [0,5,1,6,2,7,3,8,4,9];
							$.each(order, function(i, f) {
								fingerpicker.append($('<div class="finger">').css('background-position', '0px -' + 60*f + 'px').click(function(e) {
									thisElement.skipUpdate = true;
									thisElement.visibleNav = uid;
									thisElement.fireEvent({eventName: 'learn', params: {
										type: types[0],
										readeruid: r.uid,
										parentuid: uid,
										finger: f
									}});
								}));
							});
							$('#nodes').append(fingerpicker).bind("click.fingerpicker", function() {
								$('#nodes').unbind("click.fingerpicker");
								fingerpicker.remove();
							});
							return false;
						}
					})));
				});
				return rows;
			};
			 
			$.each(getReadersElement(typeList, elem.uid, indent + 1), function(i,r) {
				r.insertAfter(insertAfter);
				insertAfter = r;
			});
		}

		if(type == "user") {
			if(($.grep(thisElement.status_READERS(), function(r, i) {
				return r.type == "an.ekeyfingerprint";})).length > 0) {
				row.append(
					$('<td class="button learn">').click(function() {
						hideInput();
						getReaderlist($(this).parent(), ["an.ekeyfingerprint"]);
						return false;
					}));
			} else if(($.grep(thisElement.status_READERS(), function(r, i) {
				return r.type == "at.anext.ba.tcscodelock.module";})).length > 0) {
				row.append(
					$('<td class="button learn">').click(function() {
						hideInput();
						getReaderlist($(this).parent(), ["at.anext.ba.tcscodelock.module"]);
						return false;
					}));
			}
			return [row, inputElementRow];
		}

		if(($.grep(thisElement.status_READERS(), function(r, i) {
			return r.type == "v8tech.serial.phg1685.slave" || r.type == "at.anext.ba.tcscodelock";})).length > 0) {
			row.append(
				$('<td class="button learn">').click(function() {
					hideInput();
					getReaderlist($(this).parent(), ["v8tech.serial.phg1685.slave","at.anext.ba.tcscodelock.module"]);
					return false;
				}));
			}
		row.append($('<td class="button folder">').click(function() {
			inputFunction = function(name) {
				thisElement.visibleNav = elem.uid;
				thisElement.fireEvent({eventName: "addfolder", params: {parentuid: elem.uid, "name": name}});
			}
			inputElementRow.show().focus();
			inputElement.val('New Folder').focus();
		}));
		row.append($('<td class="button user">').click(function() {
			inputFunction = function(name) {
				thisElement.visibleNav = elem.uid;
				thisElement.fireEvent({eventName: "adduser", params: {parentuid: elem.uid, "name": name}});
			}
			inputElementRow.show();
			inputElement.val('New User').focus();
		}));
		return [row, inputElementRow];
	},

	status_READERS: function() {
		return this.getNodeStatusValue("readers");
	},
	status_ACTIONS: function() {
		return this.getNodeStatusValue("actions");
	},
	status_FOLDERS: function() {
		return this.getNodeStatusValue("folders");
	}
});


/*
 * PageLink class
 */

PageLink = $.klass(Node, {
	// constructor
	init: function( nodeObject ) {
		this._super( arguments, nodeObject);
	},
	// create ui elements
	initUI : function() {
		
		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		var pageUid = thisElement.getUid();
		var page = Page.getPage(pageUid);
		
		nodeElement.addClass('page-link');
		var _link = jQuery('<div>').addClass('icon-container')
		.append(
			jQuery('<span>').addClass('icon').css(page.getPageIconCss())
		);
		nodeElement.find('.content').append( _link );
		
		_link.click(function(e){
			var pageUid = thisElement.getUid();
			var page = Page.getPage(pageUid);
			if (page) {
				page.loadPage();
			} else {
				LOG.error('can\'t load page with uid: ' + pageUid);
			}
		});
		
		this.updateNodeVisuals();
		return nodeElement;
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
		// not required for PageLink node
	}
});


/*
 * VirtualSwitch class
 */
VirtualSwitch = $.klass(Node, {
	// constructor
	init: function( nodeObject ) {
		this._super( arguments, nodeObject);
	},
	// create ui elements
	initUI : function() {
		
		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		var _switch = jQuery('<span>').addClass('switch');
		_switch.append(
				jQuery('<label>')
				.append( jQuery('<span>').addClass('on').html( '' ) )
				.append( jQuery('<span>').addClass('toggle') )
				.append( jQuery('<span>').addClass('off').html( '' ) )
		)
		nodeElement.find('.content').append( _switch );
		
		_switch.click(function(e){
			var node = thisElement;
			node.event_TOGGLE();
		});
		
		return nodeElement;
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
		
		var yepNope = [];
		yepNope.push({
			test : this.status_OUT_INDICATION(),
			yep : 'status-POWER-ON',
			nope : 'status-POWER-OFF'
		});
		Node.yepNope('#'+ this.getUid(), yepNope);
	},
	// define node based events
	event_TOGGLE : function() {
		this.fireEvent({ eventName : 'TOGGLE', params : false });
	},
	status_OUT_INDICATION : function(){
		return this.getNodeStatusValue('OUT_INDICATION');
	},
});

/*
 * VirtualSwitch class
 */
Valve = $.klass(Node, {
	// constructor
	init: function( nodeObject ) {
		this._super( arguments, nodeObject);
	},
	// create ui elements
	initUI : function() {
		
		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		var _switch = jQuery('<span>').addClass('switch');
		if ((thisElement._nodeObject.url1) && (thisElement._nodeObject.url1.length > 0)) {
			if ((thisElement._nodeObject.url2) && (thisElement._nodeObject.url1.length > 0)) {
				// 2 user defined icons
				var _switch = jQuery('<div>').addClass('switch').html('').appendTo( nodeElement.find('.content') );
				_switch.css('background-image', 'url("' + thisElement._nodeObject.url1.replace(/\?.*/,'') + '")').css('background-size', '60px 60px').css('background-repeat', 'no-repeat');
				this.useOwnIcons = 2;
				this.ownSwitch = _switch;
			} else {
				// 1 user defined icon
				var _switch = jQuery('<div>').addClass('switch').html('').appendTo( nodeElement.find('.content') );
				_switch.css('background-image', 'url("' + thisElement._nodeObject.url1.replace(/\?.*/,'') + '")').css('background-size', '120px 60px').css('background-repeat', 'no-repeat');
				this.useOwnIcons = 1;
				this.ownSwitch = _switch;
			}
			if (nxi.isLayoutFloatMode()) {
				var params = this.getUrlVars(thisElement._nodeObject.url1);
				if (thisElement._nodeObject.url1 && params['background']) {
					_switch.css('box-shadow', 'none');
					_switch.css('-webkit-box-shadow', 'none');
					_switch.css('background-color', params['background']);
				} else {
					_switch.css('background-color', '#e1e1e1');
				}
			} else {
				_switch.css('background-color', '#e1e1e1');
			}
		} else {
			_switch = jQuery('<span>').addClass('switch');
			_switch.append(
				jQuery('<label>')
				.append( jQuery('<span>').addClass('on').html( '' ) )
				.append( jQuery('<span>').addClass('toggle') )
				.append( jQuery('<span>').addClass('off').html( '' ) )
			)
			this.useOwnIcons = 0;
		}
		nodeElement.find('.content').append( _switch );
		
		_switch.click(function(e){
			var node = thisElement;
			var status = node.status_POWER();
			node.event_SWITCH(!status);
		});
		
		return nodeElement;
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
		
		
		
		var yepNope = [];
		if (this.useOwnIcons == 2) {
			var imgElement = this.ownSwitch;
			if (this.status_POWER()) {
				imgElement.css('background-image', 'url("' + this._nodeObject.url2.replace(/\?.*/,'') + '")');
			} else {
				imgElement.css('background-image', 'url("' + this._nodeObject.url1.replace(/\?.*/,'') + '")');
			}
		} else if (this.useOwnIcons == 1) {
			var imgElement = this.ownSwitch;
			if (this.status_POWER()) {
				imgElement.css('background-position', '-60px 0px');
			} else {
				imgElement.css('background-position', '0px 0px');				
			}
		} else {
			var yepNope = [];
			yepNope.push({
				test : this.status_POWER(),
				yep : 'status-POWER-ON',
				nope : 'status-POWER-OFF'
			});
			Node.yepNope('#'+ this.getUid(), yepNope);
		} 
	},
	// define node based events
	event_SWITCH : function(value) {
		this.fireEvent({ eventName : 'SWITCH', params : { 'value': value} });
	},
	status_POWER : function(){
		return this.getNodeStatusValue('POWER');
	},
});


/*
 * Actuator class
 */
Actuator = $.klass(Node, {
	// constructor
	init: function( nodeObject, isGroup ) {
		this._super( arguments, nodeObject);
		this.isGroup = isGroup;
	},
	// create ui elements
	initUI : function() {
		
		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		/*
		 * jQuery('<span>').addClass('setting-auto-mode').html('A').appendTo(nodeElement.find('.content'));
		 * jQuery('<span>').addClass('setting-manual-mode').html('M').appendTo(nodeElement.find('.content'));
		 */
		// this.updateNodeVisuals();
		return nodeElement;
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
		
		var yepNope = [];
		yepNope.push({
			test : this.status_SWITCH(),
			yep : 'status-POWER-ON',
			nope : 'status-POWER-OFF'
		});
		yepNope.push({
			test : this.status_AUTO(),
			yep : 'status-AUTO-ON',
			nope : 'status-AUTO-OFF'
		});
		yepNope.push({
			test : this.status_MANUAL(),
			yep : 'status-MANUAL-ON',
			nope : 'status-MANUAL-OFF'
		});
		Node.yepNope('#'+ this.getUid(), yepNope);
	},
	// define node based events
	event_ON : function() {
		this.fireEvent({ eventName : 'SWITCH', params : { value : true } });
	},
	event_OFF : function() {
		this.fireEvent({ eventName : 'SWITCH', params : { value : false } });
	},
	event_TOGGLE : function() {
		this.fireEvent({ eventName : 'TOGGLE', params : false });
	},
	status_SWITCH : function(){
		return this.getNodeStatusValue('POWER');
	},
	status_AUTO : function(){
		return this.getNodeStatusValue('AUTO');
	},
	status_MANUAL : function(){
		var result = this.getNodeStatusValue('MANUAL');
		if (result == null) {
			return true;
		} else {
			return result;
		}
	},
});

/*
 * ActuatorDigital class
 */
ActuatorDigital = $.klass(Actuator, {
	// constructor
	init: function( nodeObject, isGroup ) {
		this._super( arguments, nodeObject);
		this.isGroup = isGroup;
	},
	// create ui elements
	initUI : function() {
		var nodeElement = this._super( arguments);
		
		var thisElement = this;
		
		var _switch;
		if ((thisElement._nodeObject.url1) && (thisElement._nodeObject.url1.length > 0)) {
			if ((thisElement._nodeObject.url2) && (thisElement._nodeObject.url1.length > 0)) {
				// 2 user defined icons
				var _switch = jQuery('<div>').addClass('switch').html('').appendTo( nodeElement.find('.content') );
				_switch.css('background-image', 'url("' + thisElement._nodeObject.url1.replace(/\?.*/,'') + '")').css('background-size', '60px 60px').css('background-repeat', 'no-repeat');
				this.useOwnIcons = 2;
				this.ownSwitch = _switch;
			} else {
				// 1 user defined icon
				var _switch = jQuery('<div>').addClass('switch').html('').appendTo( nodeElement.find('.content') );
				_switch.css('background-image', 'url("' + thisElement._nodeObject.url1.replace(/\?.*/,'') + '")').css('background-size', '120px 60px').css('background-repeat', 'no-repeat');
				this.useOwnIcons = 1;
				this.ownSwitch = _switch;
			}
			if (nxi.isLayoutFloatMode()) {
				var params = this.getUrlVars(thisElement._nodeObject.url1);
				if (thisElement._nodeObject.url1 && params['background']) {
					_switch.css('box-shadow', 'none');
					_switch.css('-webkit-box-shadow', 'none');
					_switch.css('background-color', params['background']);
				} else {
					_switch.css('background-color', '#e1e1e1');
				}
			} else {
				_switch.css('background-color', '#e1e1e1');
			}
		} else {
			_switch = jQuery('<span>').addClass('switch');
			_switch.append(
				jQuery('<label>')
				.append( jQuery('<span>').addClass('on').html( '' ) )
				.append( jQuery('<span>').addClass('toggle') )
				.append( jQuery('<span>').addClass('off').html( '' ) )
			)
			this.useOwnIcons = 0;
		}
		nodeElement.find('.content').append( _switch );
		
		_switch.click(function(e){
			var node = thisElement;
			node.event_TOGGLE();
		});
		
		return nodeElement;
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
		
		if (this.useOwnIcons == 2) {
			var imgElement = this.ownSwitch;
			if (this.status_POWER()) {
				imgElement.css('background-image', 'url("' + this._nodeObject.url2.replace(/\?.*/,'') + '")');
			} else {
				imgElement.css('background-image', 'url("' + this._nodeObject.url1.replace(/\?.*/,'') + '")');
			}
		} else if (this.useOwnIcons == 1) {
			var imgElement = this.ownSwitch;
			if (this.status_POWER()) {
				imgElement.css('background-position', '-60px 0px');
			} else {
				imgElement.css('background-position', '0px 0px');				
			}
		} else {
			var yepNope = [];
			yepNope.push({
				test : this.status_POWER(),
				yep : 'status-POWER-ON',
				nope : 'status-POWER-OFF'
			});
			Node.yepNope('#'+ this.getUid(), yepNope);
		} 
	},
	// define node based events
	event_TOGGLE : function() {
		this.fireEvent({ eventName : 'TOGGLE', params : false });
	},
	status_POWER : function(){
		return this.getNodeStatusValue('POWER');
	},
});


/*
 * PowerOutlet class
 */
PowerOutlet = $.klass(Actuator, {
	// constructor
	init: function( nodeObject, isGroup ) {
		this._super( arguments, nodeObject);
		this.isGroup = isGroup;
	},
	// create ui elements
	initUI : function() {
		
		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		var _switch;
		if ((thisElement._nodeObject.url1) && (thisElement._nodeObject.url1.length > 0)) {
			if ((thisElement._nodeObject.url2) && (thisElement._nodeObject.url1.length > 0)) {
				// 2 user defined icons
				var _switch = jQuery('<div>').addClass('switch').html('').appendTo( nodeElement.find('.content') );
				_switch.css('background-image', 'url("' + thisElement._nodeObject.url1.replace(/\?.*/,'') + '")').css('background-size', '60px 60px').css('background-repeat', 'no-repeat');
				this.useOwnIcons = 2;
				this.ownSwitch = _switch;
			} else {
				// 1 user defined icon
				var _switch = jQuery('<div>').addClass('switch').html('').appendTo( nodeElement.find('.content') );
				_switch.css('background-image', 'url("' + thisElement._nodeObject.url1.replace(/\?.*/,'') + '")').css('background-size', '120px 60px').css('background-repeat', 'no-repeat');
				this.useOwnIcons = 1;
				this.ownSwitch = _switch;
			}
			if (nxi.isLayoutFloatMode()) {
				var params = this.getUrlVars(thisElement._nodeObject.url1);
				if (thisElement._nodeObject.url1 && params['background']) {
					_switch.css('box-shadow', 'none');
					_switch.css('-webkit-box-shadow', 'none');
					_switch.css('background-color', params['background']);
				} else {
					_switch.css('background-color', '#e1e1e1');
				}
			} else {
				_switch.css('background-color', '#e1e1e1');
			}
		} else {
			_switch = jQuery('<span>').addClass('switch');
			_switch.append(
				jQuery('<label>')
				.append( jQuery('<span>').addClass('on').html( '' ) )
				.append( jQuery('<span>').addClass('toggle') )
				.append( jQuery('<span>').addClass('off').html( '' ) )
			)
			this.useOwnIcons = 0;
		}
		nodeElement.find('.content').append( _switch );
		
		_switch.click(function(e){
			var node = thisElement;
			node.event_TOGGLE();
		});
		
		return nodeElement;
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
		
		if (this.useOwnIcons == 2) {
			var imgElement = this.ownSwitch;
			if (this.status_POWER()) {
				imgElement.css('background-image', 'url("' + this._nodeObject.url2.replace(/\?.*/,'') + '")');
			} else {
				imgElement.css('background-image', 'url("' + this._nodeObject.url1.replace(/\?.*/,'') + '")');
			}
		} else if (this.useOwnIcons == 1) {
			var imgElement = this.ownSwitch;
			if (this.status_POWER()) {
				imgElement.css('background-position', '-60px 0px');
			} else {
				imgElement.css('background-position', '0px 0px');				
			}
		} else {
			var yepNope = [];
			yepNope.push({
				test : this.status_POWER(),
				yep : 'status-POWER-ON',
				nope : 'status-POWER-OFF'
			});
			Node.yepNope('#'+ this.getUid(), yepNope);
		} 
	},
	status_POWER : function(){
		return this.getNodeStatusValue('POWER');
	}
});


/*
 * NodeLight class
 */
NodeLight = $.klass(Actuator, {
	// constructor
	init: function( nodeObject, isGroup ) {
		this._super( arguments, nodeObject);
		this.isGroup = isGroup;
	},
	// create ui elements
	initUI : function() {
		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		if (this.isGroup) {
			nodeElement.addClass('v8tech-actuators-lights-Light');
		}

		var _switch;
		if ((thisElement._nodeObject.url1) && (thisElement._nodeObject.url1.length > 0)) {
			if ((thisElement._nodeObject.url2) && (thisElement._nodeObject.url1.length > 0)) {
				// 2 user defined icons
				var _switch = jQuery('<div>').addClass('switch').html('').appendTo( nodeElement.find('.content') );
				_switch.css('background-image', 'url("' + thisElement._nodeObject.url1.replace(/\?.*/,'') + '")').css('background-size', '60px 60px').css('background-repeat', 'no-repeat');
				this.useOwnIcons = 2;
				this.ownSwitch = _switch;
			} else {
				// 1 user defined icon
				var _switch = jQuery('<div>').addClass('switch').html('').appendTo( nodeElement.find('.content') );
				_switch.css('background-image', 'url("' + thisElement._nodeObject.url1.replace(/\?.*/,'') + '")').css('background-size', '120px 60px').css('background-repeat', 'no-repeat');
				this.useOwnIcons = 1;
				this.ownSwitch = _switch;
			}
			if (nxi.isLayoutFloatMode()) {
				var params = this.getUrlVars(thisElement._nodeObject.url1);
				if (thisElement._nodeObject.url1 && params['background']) {
					_switch.css('box-shadow', 'none');
					_switch.css('-webkit-box-shadow', 'none');
					_switch.css('background-color', params['background']);
				} else {
					_switch.css('background-color', '#e1e1e1');
				}
			} else {
				_switch.css('background-color', '#e1e1e1');
			}
		} else {
			_switch = jQuery('<span>').addClass('switch');
			_switch.append(
				jQuery('<label>')
				.append( jQuery('<span>').addClass('on').html( '' ) )
				.append( jQuery('<span>').addClass('toggle') )
				.append( jQuery('<span>').addClass('off').html( '' ) )
			)
			this.useOwnIcons = 0;
		}
		nodeElement.find('.content').append( _switch );
		
		_switch.click(function(e){
			var node = thisElement;
			node.event_TOGGLE();
		});
		
		return nodeElement;
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
		
		if (this.useOwnIcons == 2) {
			var imgElement = this.ownSwitch;
			if (this.status_POWER()) {
				imgElement.css('background-image', 'url("' + this._nodeObject.url2.replace(/\?.*/,'') + '")');
			} else {
				imgElement.css('background-image', 'url("' + this._nodeObject.url1.replace(/\?.*/,'') + '")');
			}
		} else if (this.useOwnIcons == 1) {
			var imgElement = this.ownSwitch;
			if (this.status_POWER()) {
				imgElement.css('background-position', '-60px 0px');
			} else {
				imgElement.css('background-position', '0px 0px');				
			}
		} else {
			var yepNope = [];
			yepNope.push({
				test : this.status_POWER(),
				yep : 'status-POWER-ON',
				nope : 'status-POWER-OFF'
			});
			Node.yepNope('#'+ this.getUid(), yepNope);
		} 
	},
	status_POWER : function(){
		return this.getNodeStatusValue('POWER');
	}
});


/*
 * NodeDimLight class
 */
NodeDimLight = $.klass(Actuator, {
	// constructor
	init: function( nodeObject, isGroup ) {
		this._super( arguments, nodeObject );
		this.isGroup = isGroup;
	},
	// create ui elements
	initUI : function() {
		var nodeElement = this._super( arguments);
		
		var thisElement = this;
		
		nodeElement.addClass('dimlight');
		
		var container = jQuery('<div>').addClass('slider-container')
			.append( jQuery('<span>').addClass('background') )
			.append( jQuery('<span>').addClass('line') )
			.append( jQuery('<span>').addClass('left')
			.mousedown(function(e){ jQuery(e.target).addClass('active'); })
			.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
			.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
			.click(function(e){
				var node = thisElement;
				node.event_OFF();
			})
		) 
		.append( jQuery('<span>').addClass('right')
			.mousedown(function(e){ jQuery(e.target).addClass('active'); })
			.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
			.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
			.click(function(e){
				var node = thisElement;
				node.event_ON();
			})
		); 
		
		jQuery('<div>').addClass('slider').appendTo(container)
		.slider(
			{ 
				orientation: "horizontal",
				range: "min",
				min : 0,
				max : 100,
				slide: function( event, ui ) {
					var value = ui.value;
					if (thisElement.dimLightScrollTimer) {
						clearTimeout(thisElement.dimLightScrollTimer);
						thisElement.dimLightScrollTimer = null;
					}
					thisElement.dimLightScrollTimer = setTimeout(function(){
						thisElement.event_DIM(value);
					},20);
				},
				start: function( event, ui ) {
					thisElement.__slider_dragging = true;
					if (window.__contentScroller) {
						window.__contentScroller.disable();
					}
				},
				stop: function( event, ui ) {
					var value = ui.value;
					thisElement.volumeSliderTimer = setTimeout(function(){
						thisElement.__slider_dragging = false;
					},100);
					if (window.__contentScroller) {
						window.__contentScroller.enable();
					}
					thisElement.event_DIM(value);
				}
			}
		); 
		container.appendTo(nodeElement.find('.content'));
		
		if ((thisElement._nodeObject.url1) && (thisElement._nodeObject.url1.length > 0)) {
			if (nxi.isLayoutFloatMode()) {
				var params = this.getUrlVars(thisElement._nodeObject.url1);
				if (thisElement._nodeObject.url1 && params['background']) {
					container.css('box-shadow', 'none');
					container.css('-webkit-box-shadow', 'none');
					container.css('background-color', params['background']);
				} else {
					container.css('background-color', '#e1e1e1');
				}
			}
		} 
		
		// this.updateNodeVisuals();
		return nodeElement;
	},
	updateNodeVisuals : function() {
		this._super( arguments);
		
		var dimStatus = this.status_DIM();
		dimStatus = dimStatus == null || isNaN(parseInt(dimStatus)) ? 0 : dimStatus;
		
		if (dimStatus != null) {
			var opacity = dimStatus /100;
			jQuery(this.getSelector()).find('.background').fadeTo(1, opacity );
			if (!this.__slider_dragging) {
				jQuery(this.getSelector()).find('.ui-slider').slider( "value", dimStatus );
			}
		}
	},
	event_DIM : function(value) {
		this.fireEvent({ eventName : 'DIM', params : { value : value } });
	},
	status_DIM : function(){
		var value = this.getNodeStatusValue('VALUE');
		if (value && value.text) {
			value = parseInt(value.text);
		}
		return value;
	},
});


/*
 * NodeDimLightIcon class
 */
NodeDimLightIcon = $.klass(Actuator, {
	// constructor
	init: function( nodeObject, isGroup ) {
		this._super( arguments, nodeObject );
		this.isGroup = isGroup;
	},
	// create ui elements
	initUI : function() {
		var nodeElement = this._super( arguments);
		
		var thisElement = this;
		
		nodeElement.addClass('dimlight');
		nodeElement.addClass('v8tech-sequences')
		this.setPopupEnabled(true);
		
		// normal content for switching
		var buttonContainer = jQuery('<span>').addClass('button-container').appendTo( nodeElement.find('.content') );
		buttonContainer.css('background-color', 'transparent');
		var _switch;
		if ((thisElement._nodeObject.url1) && (thisElement._nodeObject.url1.length > 0)) {
			if ((thisElement._nodeObject.url2) && (thisElement._nodeObject.url1.length > 0)) {
				// 2 user defined icons
				var _switch = jQuery('<div>').addClass('switch').html('').appendTo( nodeElement.find('.content') );
				_switch.css('background-image', 'url("' + thisElement._nodeObject.url1.replace(/\?.*/,'') + '")').css('background-size', '60px 60px').css('background-repeat', 'no-repeat');
				this.useOwnIcons = 2;
				this.ownSwitch = _switch;
			} else {
				// 1 user defined icon
				var _switch = jQuery('<div>').addClass('switch').html('').appendTo( nodeElement.find('.content') );
				_switch.css('background-image', 'url("' + thisElement._nodeObject.url1.replace(/\?.*/,'') + '")').css('background-size', '120px 60px').css('background-repeat', 'no-repeat');
				this.useOwnIcons = 1;
				this.ownSwitch = _switch;
			}
			if (nxi.isLayoutFloatMode()) {
				var params = this.getUrlVars(thisElement._nodeObject.url1);
				if (thisElement._nodeObject.url1 && params['background']) {
					_switch.css('box-shadow', 'none');
					_switch.css('-webkit-box-shadow', 'none');
					_switch.css('background-color', params['background']);
				} else {
					_switch.css('background-color', '#e1e1e1');
				}
			} else {
				_switch.css('background-color', '#e1e1e1');
			}
		} else {
			_switch = jQuery('<span>').addClass('switch');
			_switch.append(
				jQuery('<label>')
				.append( jQuery('<span>').addClass('on').html( '' ) )
				.append( jQuery('<span>').addClass('toggle') )
				.append( jQuery('<span>').addClass('off').html( '' ) )
			)
			this.useOwnIcons = 0;
		}
		buttonContainer.append( _switch );
		var position = jQuery('<span>').addClass('position');
		var positioninner = jQuery('<span>').addClass('position-inner'); 
		position.append(positioninner);
		position.appendTo( buttonContainer ); 
		if (this.contentColor) {
			position.css('border-color', this.contentColor);
			positioninner.css('background-color', this.contentColor);
		}
		
		
		_switch.click(function(e){
			var node = thisElement;
			node.event_TOGGLE();
		});
		
		// Popup content for dimming + switching
		var container = jQuery('<div>').addClass('slider-container')
			.append( jQuery('<span>').addClass('background').css("background-color", this.contentColor) )
			.append( jQuery('<span>').addClass('line') )
			.append( jQuery('<span>').addClass('left')
			.mousedown(function(e){ jQuery(e.target).addClass('active'); })
			.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
			.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
			.click(function(e){
				var node = thisElement;
				node.event_OFF();
			})
		) 
		.append( jQuery('<span>').addClass('right')
			.mousedown(function(e){ jQuery(e.target).addClass('active'); })
			.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
			.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
			.click(function(e){
				var node = thisElement;
				node.event_ON();
			})
		); 
		
		jQuery('<div>').addClass('slider').appendTo(container)
		.slider(
			{ 
				orientation: "horizontal",
				range: "min",
				min : 0,
				max : 100,
				slide: function( event, ui ) {
					var value = ui.value;
					if (thisElement.dimLightScrollTimer) {
						clearTimeout(thisElement.dimLightScrollTimer);
						thisElement.dimLightScrollTimer = null;
					}
					thisElement.dimLightScrollTimer = setTimeout(function(){
						thisElement.event_DIM(value);
					},20);
				},
				start: function( event, ui ) {
					thisElement.__slider_dragging = true;
					if (window.__contentScroller) {
						window.__contentScroller.disable();
					}
				},
				stop: function( event, ui ) {
					var value = ui.value;
					thisElement.volumeSliderTimer = setTimeout(function(){
						thisElement.__slider_dragging = false;
					},100);
					if (window.__contentScroller) {
						window.__contentScroller.enable();
					}
					thisElement.event_DIM(value);
				}
			}
		); 

		var popupContent = nodeElement.find('.popup-content');
		container.appendTo(popupContent);
			
		if ((thisElement._nodeObject.url1) && (thisElement._nodeObject.url1.length > 0)) {
			if (nxi.isLayoutFloatMode()) {
				var params = this.getUrlVars(thisElement._nodeObject.url1);
				if (thisElement._nodeObject.url1 && params['background']) {
					container.css('box-shadow', 'none');
					container.css('-webkit-box-shadow', 'none');
					container.css('background-color', params['background']);
				} else {
					container.css('background-color', '#e1e1e1');
				}
			}
		} 

		var popupButton = nodeElement.find('.popup-button');
		if (popupButton) {
			popupButton.css('left', '30px');
			popupButton.css('height', '0px');
		}

		return nodeElement;
	},
	updateNodeVisuals : function() {
		this._super( arguments);
		
		var dimStatus = this.status_DIM();
		dimStatus = dimStatus == null || isNaN(parseInt(dimStatus)) ? 0 : dimStatus;
		
		if (dimStatus != null) {
			var opacity = dimStatus /100;
			jQuery(this.getSelector()).find('.background').fadeTo(1, opacity );
			if (!this.__slider_dragging) {
				jQuery(this.getSelector()).find('.ui-slider').slider( "value", dimStatus );
			}

			var posElem = jQuery(this.getSelector()).find('.position');
			var posElementWidth = posElem.width();
			var width = posElementWidth * (dimStatus / 100);
			jQuery(this.getSelector()).find('.position-inner').css('width', width + 'px' );
		}
		
		// Icon
		if (this.useOwnIcons == 2) {
			var imgElement = this.ownSwitch;
			if (this.status_POWER()) {
				imgElement.css('background-image', 'url("' + this._nodeObject.url2.replace(/\?.*/,'') + '")');
			} else {
				imgElement.css('background-image', 'url("' + this._nodeObject.url1.replace(/\?.*/,'') + '")');
			}
		} else if (this.useOwnIcons == 1) {
			var imgElement = this.ownSwitch;
			if (this.status_POWER()) {
				imgElement.css('background-position', '-60px 0px');
			} else {
				imgElement.css('background-position', '0px 0px');				
			}
		} else {
			var yepNope = [];
			yepNope.push({
				test : this.status_POWER(),
				yep : 'status-POWER-ON',
				nope : 'status-POWER-OFF'
			});
			Node.yepNope('#'+ this.getUid(), yepNope);
		} 

	},
	event_DIM : function(value) {
		this.fireEvent({ eventName : 'DIM', params : { value : value } });
	},
	status_DIM : function(){
		var value = this.getNodeStatusValue('VALUE');
		if (value && value.text) {
			value = parseInt(value.text);
		}
		return value;
	},
	status_POWER : function(){
		return this.getNodeStatusValue('POWER');
	},
});


/*
 * AnalogActuator class
 */
AnalogActuator = $.klass(Actuator, {
	// constructor
	init: function( nodeObject, isGroup ) {
		this._super( arguments, nodeObject);
		this.isGroup = isGroup;
	},
	// create ui elements
	initUI : function() {
		
		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		this.setPopupEnabled(true);
		
		nodeElement.addClass('analog-actuator');
		jQuery('<div>').addClass('value')
		.append( jQuery('<span>').addClass('inner-value')  )
		.append( jQuery('<span>').addClass('inner-value-unit') )
		.appendTo(nodeElement.find('.content'));
		
		var actionHandler = function(e) {
			var el = jQuery(e.target);
			var value = el.attr('value');
			var valueElement = nodeElement.find('.content>.value>.inner-value');
			
			switch (value) {
			  case "back":
				var newValue = '';
				if (valueElement.text() && valueElement.text().length > 1) {
					newValue = valueElement.text().substr(0,valueElement.text().length-1)
				}
				valueElement.text( newValue )
			    break;
			  case "clear":
				valueElement.text( '' )
			    break;
			  case "enter":
				thisElement.event_SET( valueElement.text() );
				thisElement.setFullscreenMode(false);
			    break;
			  default:
				valueElement.text( valueElement.text() + value )
			    break;
			}
		}
		var mouseDown = function(e){ jQuery(e.target).addClass('active'); }
		var mouseUp = function(e){ jQuery(e.target).removeClass('active'); }
		var mouseLeave = function(e){ jQuery(e.target).removeClass('active'); }
		
		var numberBlock = jQuery('<div>').addClass('number-block')
		.append( jQuery('<span>').addClass('button').addClass('button-7').attr('value', '7').html('7').click(actionHandler).mousedown(mouseDown).mouseup(mouseUp).mouseleave(mouseLeave) )
		.append( jQuery('<span>').addClass('button').addClass('button-8').attr('value', '8').html('8').click(actionHandler).mousedown(mouseDown).mouseup(mouseUp).mouseleave(mouseLeave) )
		.append( jQuery('<span>').addClass('button').addClass('button-9').attr('value', '9').html('9').click(actionHandler).mousedown(mouseDown).mouseup(mouseUp).mouseleave(mouseLeave) )
		
		.append( jQuery('<span>').addClass('button').addClass('button-back').attr('value', 'back').html('').click(actionHandler).mousedown(mouseDown).mouseup(mouseUp).mouseleave(mouseLeave) )
		
		.append( jQuery('<span>').addClass('button').addClass('button-4').attr('value', '4').html('4').click(actionHandler).mousedown(mouseDown).mouseup(mouseUp).mouseleave(mouseLeave) )
		.append( jQuery('<span>').addClass('button').addClass('button-5').attr('value', '5').html('5').click(actionHandler).mousedown(mouseDown).mouseup(mouseUp).mouseleave(mouseLeave) )
		.append( jQuery('<span>').addClass('button').addClass('button-6').attr('value', '6').html('6').click(actionHandler).mousedown(mouseDown).mouseup(mouseUp).mouseleave(mouseLeave) )
		
		.append( jQuery('<span>').addClass('button').addClass('button-clear').attr('value', 'clear').html('C').click(actionHandler).mousedown(mouseDown).mouseup(mouseUp).mouseleave(mouseLeave) )

		.append( jQuery('<span>').addClass('button').addClass('button-1').attr('value', '1').html('1').click(actionHandler).mousedown(mouseDown).mouseup(mouseUp).mouseleave(mouseLeave) )
		.append( jQuery('<span>').addClass('button').addClass('button-2').attr('value', '2').html('2').click(actionHandler).mousedown(mouseDown).mouseup(mouseUp).mouseleave(mouseLeave) )
		.append( jQuery('<span>').addClass('button').addClass('button-3').attr('value', '3').html('3').click(actionHandler).mousedown(mouseDown).mouseup(mouseUp).mouseleave(mouseLeave) )
		
		.append( jQuery('<span>').addClass('button').addClass('button-enter').attr('value', 'enter').html('').click(actionHandler).mousedown(mouseDown).mouseup(mouseUp).mouseleave(mouseLeave) )

		.append( jQuery('<span>').addClass('button').addClass('button-0').attr('value', '0').html('0').click(actionHandler).mousedown(mouseDown).mouseup(mouseUp).mouseleave(mouseLeave) )
		.append( jQuery('<span>').addClass('button').addClass('button-decimal-point').attr('value', '.').html(',').click(actionHandler).mousedown(mouseDown).mouseup(mouseUp).mouseleave(mouseLeave) )
		
		.appendTo( nodeElement.find('.popup-content') );
		
		// this.updateNodeVisuals();
		return nodeElement;
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
		
		var _value = "";
		var _unit = "";
		
		var value = this.status_VALUE();
		if (value && value.value.text) {
			_value = value.value.text;
		} else if (value && value.value) {
			_value = value.value;
		}
		if (value && value.value && value.value.unit && jQuery.trim(value.value.unit) != "") {
			_unit = jQuery.trim(value.value.unit);
		}
		if (_unit == "") {
			jQuery(this.getSelector()).removeClass('has-unit');
		} else {
			jQuery(this.getSelector()).addClass('has-unit');
		}
		
		if ( !jQuery(this.getSelector()).hasClass('event-request-SET') ) {
			jQuery(this.getSelector()).find('.inner-value').html(_value);
			jQuery(this.getSelector()).find('.inner-value-unit').html(_unit);
		}
		
		/*
		 * var _value = "";
		 * 
		 * var value = this.status_VALUE(); if (value && value.value.text) {
		 * _value = value.value.text; } else if (value && value.value) { _value =
		 * value.value; } if (
		 * !jQuery(this.getSelector()).hasClass('event-request-SET') ) {
		 * jQuery(this.getSelector()).find('.value').html(_value); }
		 */
	},
	// define node based status
	event_SET : function(value) {
		this.fireEvent({ eventName : 'SET', params : { value : value } });
	},
	eventCallback: function(eventName, params, response) {
		this._super( arguments, eventName, params, response);
		
		if (response != true) {
			LOG.error(response);
		}
		this.updateNodeVisuals();
	},
	status_VALUE : function(){
		return this.getNodeStatusData('VALUE');
	}
});


/*
 * SimpleSequence
 */
SimpleSequence = $.klass(Node, {
	// constructor
	init: function( nodeObject ) {
		this._super( arguments, nodeObject);
	},
	// create ui elements
	initUI : function() {

		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		nodeElement.addClass('simple-sequence');
		var buttonContainer = jQuery('<span>').addClass('button-container').appendTo( nodeElement.find('.content') );
		jQuery('<span>').addClass('button').addClass('button-sequence')
		.mousedown(function(e){ jQuery(e.target).addClass('active'); })
		.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
		.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
		.click(function(e){
			var node = thisElement;
			if (jQuery(thisElement.getSelector()).hasClass('status-running')) {
				node.event_STOP();
			} else {
				node.event_START();
			}
		}).appendTo(buttonContainer);
		
		jQuery('<span>').addClass('position').append( jQuery('<span>').addClass('position-inner') ).appendTo( buttonContainer ); 
		
		// this.updateNodeVisuals();
		return nodeElement;
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
		
		var yepNope = [];
		yepNope.push({
			test : this.status_RUNNING(),
			yep : 'status-running',
			nope : ''
		});
		Node.yepNope('#'+ this.getUid(), yepNope);
		
		var posElem = jQuery(this.getSelector()).find('.position');
		var posElementWidth = posElem.width();
		var width = posElementWidth * (this.status_POSITION() / 100);
		jQuery(this.getSelector()).find('.position-inner').css('width', width + 'px' );
		
	},
	// define node based events
	event_START : function() {
		this.fireEvent({ eventName : 'START' });
	},
	event_STOP : function() {
		this.fireEvent({ eventName : 'STOP' });
	},
	status_POSITION : function(){
		return this.getNodeStatusValue('position');
	},
	status_RUNNING : function() {
		return this.getNodeStatusValue('running');
	}
});


/*
 * ImpulseSequence
 */
ImpulseSequence = $.klass(Node, {
	// constructor
	init: function( nodeObject ) {
		this._super( arguments, nodeObject);
	},
	// create ui elements
	initUI : function() {

		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		nodeElement.addClass('impulse-sequence');
		var buttonContainer = jQuery('<span>').addClass('button-container').appendTo( nodeElement.find('.content') );
		jQuery('<span>').addClass('button').addClass('button-sequence')
		.mousedown(function(e){ jQuery(e.target).addClass('active'); })
		.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
		.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
		.click(function(e){
			var node = thisElement;
			node.event_TRIGGER();
		}).appendTo(buttonContainer);
		
		jQuery('<span>').addClass('position').append( jQuery('<span>').addClass('position-inner') ).appendTo( buttonContainer );

		// this.updateNodeVisuals();
		return nodeElement;
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
		
		var posElem = jQuery(this.getSelector()).find('.position');
		var posElementWidth = posElem.width();
		var width = posElementWidth * (this.status_POSITION() / 100);
		jQuery(this.getSelector()).find('.position-inner').css('width', width + 'px' );
	},
	// define node based events
	event_TRIGGER : function() {
		this.fireEvent({ eventName : 'TRIGGER' });
	},
	event_STEP_BACK : function() {
		this.fireEvent({ eventName : 'STEP_BACK' });
	},
	status_POSITION : function(){
		return this.getNodeStatusValue('position');
	},
});


/*
 * RepeaterNode class
 */
RepeaterNode = $.klass(Node, {
	// constructor
	init: function( nodeObject ) {
		this._super( arguments, nodeObject );
	},
	// create ui elements
	initUI : function() {
		var nodeElement = this._super( arguments);
		
		var thisElement = this;
		
		var container = jQuery('<div>').addClass('repeater-container')
		.append( jQuery('<span>').addClass('center-icon') )
		.append( jQuery('<span>').addClass('right-icon') )
		
		var slider = jQuery('<div>').addClass('repeater').appendTo(container)
		.slider(
			{ 
				orientation: "horizontal",
				range: "min",
				animate: 300,
				min : 0,
				max : 100,
				start: function( event, ui ) {
					window.__slider_dragging = true;
					if (window.__contentScroller) {
						window.__contentScroller.disable();
					}
				},
				stop: function( event, ui ) {
					var timeOut = 1300;
					if (ui.value == 100) {
						thisElement.event_IN();
						setTimeout(function(){ container.find( ".repeater" ).addClass( "active"); }, 500);
					} else {
						timeOut = 0;
					}
					if (ui.value == 0) {
						setTimeout(function(){ container.find( ".repeater" ).removeClass( "active"); }, 1);
					}
					setTimeout(function(){ 
						container.find( ".repeater" ).slider( "value", 0 );
						container.find( ".repeater" ).removeClass( "active");
						// setTimeout(function(){ jQuery( ".repeater"
						// ).removeClass( "active"); }, 400);
					},timeOut);
					if (window.__contentScroller) {
						window.__contentScroller.enable();
					}
				}
			}
		); 
		container.appendTo(nodeElement.find('.content'));
		
		// this.updateNodeVisuals();
		return nodeElement;
	},
	updateNodeVisuals : function() {
		this._super( arguments);
	},
	event_IN : function() {
		this.fireEvent({ eventName : 'IN' });
	}
});



/*
 * RGBNode class
 */
RGBNode = $.klass(Node, {
	// constructor
	init: function( nodeObject ) {
		this._super( arguments, nodeObject );
	},
	// create ui elements
	initUI : function() {
		var nodeElement = this._super( arguments);
		
		var thisElement = this;
		
		this.setPopupEnabled(true);
		
		var valueContainer = jQuery('<span>').addClass('value-container')
		.appendTo( nodeElement.find('.content') );
		
		var container = jQuery('<div>').addClass('slider-container')
		.append( jQuery('<span>').addClass('background') )
		.append( jQuery('<span>').addClass('line') )
		.append( jQuery('<span>').addClass('left')
			.mousedown(function(e){ jQuery(e.target).addClass('active'); })
			.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
			.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
			.click(function(e){
				var node = thisElement;
				node.event_V(0);
			})
		) 
		.append( jQuery('<span>').addClass('right')
			.mousedown(function(e){ jQuery(e.target).addClass('active'); })
			.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
			.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
			.click(function(e){
				var node = thisElement;
				node.event_V(100);
			})
		); 
		
		jQuery('<div>').addClass('slider').appendTo(container)
		.slider(
			{ 
				orientation: "horizontal",
				range: "min",
				min : 0,
				max : 100,
				slide: function( event, ui ) {
					var value = ui.value;
					if (window.rgbSliderTimer) {
						clearTimeout(window.rgbSliderTimer);
						window.rgbSliderTimer = null;
					}
					window.rgbSliderTimer = setTimeout(function(){
						thisElement.event_V(value);
					},20);
					
				},
				start: function( event, ui ) {
					window.__slider_dragging = true;
					if (window.__contentScroller) {
						window.__contentScroller.disable();
					}
				},
				stop: function( event, ui ) {
					window.volumeSliderTimer = setTimeout(function(){
						window.__slider_dragging = false;
					},100);
					if (window.__contentScroller) {
						window.__contentScroller.enable();
					}
				}
			}
		); 
		container.appendTo(nodeElement.find('.content'));
		
		var colorPicker = jQuery('<div>').addClass('color-picker')
		.click(function(e) {
			var handle = nodeElement.find('.color-picker-handle');
			
			var left = e.offsetX - (handle.width() /2);
			if (left < 0) {
				left = 0;
			}
			var top = e.offsetY - (handle.height() /2);
			if (top < 0) {
				top = 0;
			}
			handle.css({
				left : left + 'px',
				top : top + 'px',
			});
			
			thisElement.setSpectrum();
		})
		.appendTo( nodeElement.find('.popup-content') );
		
		jQuery('<div>').addClass('color-picker-handle')
		.draggable({
		  	containment: "parent",
			scroll: false,
			cursor: 'move',
			start: function( event, ui ) {
				window.__slider_dragging = true;
				if (window.__contentScroller) {
					window.__contentScroller.disable();
				}
			},
			drag: function( event, ui ) {
				if (window.rgbScrollTimer) {
					clearTimeout(window.rgbScrollTimer);
					window.rgbScrollTimer = null;
				}
				window.rgbScrollTimer = setTimeout(function(){
					thisElement.setSpectrum();
				},20);
			},
			stop: function( event, ui ) { 
				thisElement.setSpectrum();
				window.volumeSliderTimer = setTimeout(function(){
					window.__slider_dragging = false;
				},100);
				if (window.__contentScroller) {
					window.__contentScroller.enable();
				}
			}
		})
		.appendTo( colorPicker );
		
		
		// this.updateNodeVisuals();
		return nodeElement;
	},
	updateNodeStatus : function(statusObject) {
		this._super( arguments, statusObject);
	},
	updateNodeVisuals : function() {
		this._super( arguments);
		
		var rgb = this.status_RGB();
		if (rgb != false) {
			var hexColor = 'rgb(' + parseInt(255/100*rgb.r) + ',' + parseInt(255/100*rgb.g) + ',' + parseInt(255/100*rgb.b) + ')';
			jQuery(this.getSelector()).find('.value-container').css('background-color', hexColor );
		}
		
		var v = this.status_V();
		if (!window.__slider_dragging && v) {
			jQuery(this.getSelector()).find('.ui-slider').slider( "value", v );
			this.setSpectrumVisual();
		}
	},
	setSpectrum: function() {
		var container = jQuery(this.getSelector()).find('.color-picker');
		var handler = jQuery(this.getSelector()).find('.color-picker-handle');
		
		var left = parseInt(handler.css('left'));
		var top = parseInt(handler.css('top'));
		var maxWidth = container.width() - handler.width();		
		var maxHeight = container.height() - handler.height();
		
		var hue = 100-(100/maxWidth*left);
		var saturation = 100-(100/maxHeight*top);
		
		this.event_H(hue);
		this.event_S(saturation);
	},
	setSpectrumVisual: function() {
		var container = jQuery(this.getSelector()).find('.color-picker');
		var handler = jQuery(this.getSelector()).find('.color-picker-handle');
		
		var maxWidth = container.width() - handler.width();		
		var maxHeight = container.height() - handler.height();
		
		var h = this.status_H();
		var s = this.status_S();
		
		if (h != false && s != false) {
			var left = maxWidth -(maxWidth/100*h);
			var top = maxHeight - (maxHeight/100*s);

			handler.css({
				'left' : left+ 'px',
				'top' : top+ 'px'
			});
		}
	},
	// Hue
	event_H : function(value) {
		this.fireEvent({ eventName : 'H', params : { value : value } });
	},
	// Lightness
	event_V : function(value) {
		this.fireEvent({ eventName : 'V', params : { value : value } });
	},
	// Saturation
	event_S : function(value) {
		this.fireEvent({ eventName : 'S', params : { value : value } });
	},
	// Hue
	status_H : function(){
		return this.getNodeStatusValue('H');
	},
	// Lightness
	status_V : function(){
		return this.getNodeStatusValue('V');
	},
	// Saturation
	status_S : function(){
		return this.getNodeStatusValue('S');
	},
	status_RGB : function(){
		var rgb = false;
		
		var rObj = this.getNodeStatusData('R');
		var gObj = this.getNodeStatusData('G');
		var bObj = this.getNodeStatusData('B');
		
		rObj = jQuery.isArray(rObj) ? rObj[rObj.length-1] : rObj;
		gObj = jQuery.isArray(gObj) ? gObj[gObj.length-1] : gObj;
		bObj = jQuery.isArray(bObj) ? bObj[bObj.length-1] : bObj;
		
		if ( rObj != undefined && gObj != undefined && bObj != undefined) {
			rgb = {
				r : rObj.value,
				g : gObj.value,
				b : bObj.value
			};
		}
		return rgb;
	}
});



/*
 * AnalogSensor class
 */
AnalogSensor = $.klass(Node, {
	// constructor
	init: function( nodeObject ) {
		this._super( arguments, nodeObject);
	},
	// create ui elements
	initUI : function() {
		
		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		nodeElement.addClass('analog-sensor');
		jQuery('<div>').addClass('value').html('').appendTo(nodeElement.find('.content'));
		jQuery('<div>').addClass('unit-value').html('').appendTo(nodeElement.find('.content')); 
		
		this.updateNodeVisuals();
		return nodeElement;
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
		
		var _value = "";
		var _unit = "";
		
		var value = this.status_VALUE();
		if (value && value.value.text) {
			_value = value.value.text;
		} else if (value && value.value) {
			_value = value.value;
		}
		if (value && value.value && value.value.unit && jQuery.trim(value.value.unit) != "") {
			_unit = jQuery.trim(value.value.unit);
		}
		if (_unit == "") {
			jQuery(this.getSelector()).removeClass('has-unit');
		} else {
			jQuery(this.getSelector()).addClass('has-unit');
		}
		jQuery(this.getSelector()).find('.unit-value').html(_unit);
		
		var t = $('<span class="analogsensoranalyzer">').html(_value).appendTo('#nodes');
		while(t.width() > 60) t.css('font-size', (parseInt(t.css('font-size')) - 1) + "px");
		$(this.getSelector()).find('.value').html(_value).css('font-size', t.css("font-size"));
		t.remove();
	},
	// define node based status
	status_VALUE : function(){
		var data = this.getNodeStatusData('VALUE');
		if (jQuery.isArray(data)) {
			data = data[data.length-1];
		}
		return data;
	}
});


/*
 * MessageNode class
 */
MessageNode = $.klass(Node, {
	scroller: null,
	// constructor
	init: function( nodeObject ) {
		this._super( arguments, nodeObject);
	},
	// create ui elements
	initUI : function() {
		
		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		this.setPopupEnabled(true);
		
		nodeElement.addClass('message-node');
		var messageContent = jQuery('<div>').addClass('message-content').appendTo( nodeElement.find('.content'));
		jQuery('<span>').addClass('icon').appendTo( messageContent ); 
		jQuery('<span>').addClass('message-title').appendTo( messageContent ); 
		jQuery('<span>').addClass('message').appendTo( messageContent ); 
		
		
		/*
		 * messageContent.bind('click', function() { if
		 * (!thisElement.isFullscreenMode()) {
		 * thisElement.setFullscreenMode(true); } else {
		 * thisElement.setFullscreenMode(false); } })
		 */
		
		this.initMessageContent();
		this.updateNodeVisuals();
		this.event_QUERYBUFFER();
		return nodeElement;
	},
	updateNodeStatus : function(statusObject) {
		var thisElement = this;
		if (statusObject === false) {
			return;
		}
		
		if (!this.messageListRequest && !this._nodeStatus) {
			this.messageListRequest = true;
			// reset messages
			$.jStorage.set(this.getUid(), {});
			// load messages from server
			this.event_QUERYBUFFER();
		} else {
			if (statusObject && statusObject.TEXT && !statusObject.TEXT.length) {
				statusObject.TEXT = [statusObject.TEXT];
			}
		}
		
		// get new messages from server
		var newMessages = statusObject.TEXT;
		// convert to array if messages has single item
		if (newMessages && !newMessages.length) {
			newMessages = [newMessages];
		}
		// set new messages
		jQuery.each(newMessages, function(index, obj){
			thisElement.setMessage(obj);
		})
		
		// extend node status properties
		this._nodeStatus = jQuery.extend(this._nodeStatus, {}, statusObject);
		// convert to array if messages has single item
		if (!(this._nodeStatus.TEXT instanceof Array)) {
			this._nodeStatus.TEXT = [this._nodeStatus.MESSAGE];
		}
		if (thisElement.scroller) {
			setTimeout(function () {
				thisElement.scroller.refresh();
		    }, 1);			
		}
	},
	getMessages : function() {
		var messages = this.messages;
		if (!messages) {
			messages = {};
		}
		
		var _messages = {};
		jQuery.each(messages, function(index, message){
			if (message && parseInt(message.flag) != 2 ) {
				_messages[message.id] = message;
			}
		});
		
		return _messages;
	},
	getMessageCount : function() {
		var count = 0;
		jQuery.each(this.getMessages(), function(index, message){
			count = count +1;
		});
		return count;
	},
	setMessage : function(messageObj) {
		if (messageObj && parseInt(messageObj.id) > 0) {
			var messages = this.getMessages();
			messages[messageObj.id] = messageObj;
			this.messages = messages;
		}
	},
	setFullscreenMode : function(fullscreenMode) {
		var thisElement = this;
		this._super( arguments, fullscreenMode);
		if (fullscreenMode) {
			if (nxi.isLayoutFloatMode()) {
				jQuery(this.getSelector()).find('.node-content > .content').hide();
			} else {
				jQuery(this.getSelector()).find('.node-content > .content').slideUp(400);
			}
			if (thisElement.scroller) {
				setTimeout(function () {
					thisElement.scroller.refresh();
			    }, 1);			
			}
		} else {
			if (nxi.isLayoutFloatMode()) {
				jQuery(this.getSelector()).find('.node-content > .content').show();
			} else {
				jQuery(this.getSelector()).find('.node-content > .content').slideDown(400);
			}
			
		}
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
		var thisElement = this;
		
		var getLlastMessage = function() {
			var lastMessage = false;
			jQuery.each(thisElement.getMessages(), function(index, message){
				if (!lastMessage) {
					lastMessage = message;
				}
				if (lastMessage && parseInt(message.id) > parseInt(lastMessage.id) ) {
					lastMessage = message;
				}
			});
			return lastMessage;
		}
		var lastMessage = getLlastMessage();
		
		var yepNope = [];
		yepNope.push({
			test : lastMessage && parseInt(lastMessage.severity) <= 20,
			yep : 'status-severity-info',
			nope : ''
		});
		yepNope.push({
			test : lastMessage && parseInt(lastMessage.severity) > 20 && parseInt(lastMessage.severity) <= 40,
			yep : 'status-severity-warning',
			nope : ''
		});
		yepNope.push({
			test : lastMessage && parseInt(lastMessage.severity) > 40 && parseInt(lastMessage.severity) <= 80,
			yep : 'status-severity-error',
			nope : ''
		});
		yepNope.push({
			test : lastMessage && parseInt(lastMessage.severity) > 80,
			yep : 'status-severity-fatal',
			nope : ''
		});
		Node.yepNope('#'+ this.getUid(), yepNope);
		
		var message = '';
		var date = '-';
			
		if ( lastMessage && lastMessage.value ) {
			var dateObj = new Date( parseInt(lastMessage.timestamp));
			var d = dateObj.getDate();
			var m = dateObj.getMonth() + 1;
			var y = dateObj.getFullYear();
			var h = dateObj.getHours();
			var i = dateObj.getMinutes();
			date =  '' + (d <= 9 ? '0' + d : d) + '.' + (m<=9 ? '0' + m : m) + '.' + y + ' - ' + (h<=9 ? '0' + h : h) + ':' + (i<=9 ? '0' + i : i);
			message = lastMessage.value;
		}
		
		var title = jQuery(this.getSelector()).find('.message-title').html( date );
		
		var p = jQuery(this.getSelector()).find('.message').html( message );
		var divh=jQuery(this.getSelector()).find('.node-content > .content').height() - title.height() -4;
		while ($(p).outerHeight()>divh) {
		    $(p).text(function (index, text) {
		        return text.replace(/\W*\s(\S)*$/, '...');
		    });
		}
		
		this.addAllMessage();
		
		if (thisElement.getMessageCount() < 1) {
			// exit fullscreen mode if no messages exists after delete a message
			if (thisElement.isFullscreenMode()) {
				thisElement.setFullscreenMode(false);
			}
			thisElement.setPopupEnabled(false);
		} else {
			thisElement.setPopupEnabled(true);
		}
	},
	addAllMessage: function() {
		var thisElement = this;
		
		var scrollerId = 'message-node-content-scroller-' + this.getUid();
		var scroller =  jQuery('#'+scrollerId).find('.scroller').html('');
		
		var messages = thisElement.getMessages()
		jQuery.each(messages, function(index, messageObj){
			
			if (messageObj) {
				
				var title = thisElement.__getFormattedDate(messageObj.timestamp);
				
				var message = jQuery('<div>').addClass('message').addClass('message-id-'+messageObj.id).prependTo(scroller);
				var content = jQuery('<div>').addClass('content').appendTo(message);
				var buttons = jQuery('<span>').addClass('button-container').addClass('left')
				.appendTo( content );
				
				content.append(
					jQuery('<div>').addClass('header')
					.append( jQuery('<span>').addClass('icon') )
					.append( jQuery('<span>').addClass('title').html(title) )
					.append( 
						jQuery('<span>').addClass('button').addClass('button-remove').append( 
							jQuery('<span>').addClass('button-inner')
						)
						.mousedown(function(e){ jQuery(this).addClass('active'); e.stopPropagation(); return true; })
						.mouseup(function(e){ jQuery(this).removeClass('active'); e.stopPropagation(); return true; })
						.mouseleave(function(e){ jQuery(this).removeClass('active'); e.stopPropagation(); return true; })
						.click(function(e){
							thisElement.event_DELETEMESSAGE(messageObj.id);
							e.stopPropagation();
							return true;
						})
					)
				)	
				.append( 
					jQuery('<div>').addClass('description-container')
					.append( jQuery('<div>').addClass('description').html( messageObj.value) )
				)
				
				var severity = parseInt(messageObj.severity);
				
				if (severity <= 20) {
					message.addClass('status-severity-info');
				} else if (severity > 20 && severity <= 40) {
					message.addClass('status-severity-warning');
				} else if (severity > 40 && severity <= 80) {
					message.addClass('status-severity-error');
				} else {
					message.addClass('status-severity-fatal');
				}
				
			}
		});

	},
	initMessageContent : function() {
		var thisElement = this;
		
		var popupContent = jQuery(this.getSelector()).find('.popup-content');
		var scrollerId = 'message-node-content-scroller-' + this.getUid();
		var scrollerContent = jQuery('<div>').addClass('scroller-content').attr('id', scrollerId).appendTo(popupContent);
//		scrollerContent.css('height', 'auto');
		scrollerContent.css('overflow', 'hidden');
		scrollerContent.css('height', '300px');
		var scroller = jQuery('<div>').addClass('scroller').appendTo(scrollerContent);
/*		
		if (nxi.browser.hasIETouch()) {
			jQuery('#'+scrollerId).css('overflow-x', 'hidden').css('overflow-y', 'auto').css('padding-right', '20px');
		} else {*/
			thisElement.scroller = new IScroll('#' + scrollerId, { 
				eventPassthrough: 'abcde',	// necessary because in some browsers drag/drop will not work by default
				mouseWheel: true,
				scrollbars: true,
				interactiveScrollbars: true,
				scrollX: false,
				scrollY: true,
				disableMouse: false,
				disableWheel: false,			
				HWCompositing: true,
				// because of drag-drop of elements!!!
				useTransition: true,
				useTransform: true,
				bounce: false
			});
			thisElement.scroller.on('scrollStart', function () {
				jQuery(sideBar.selector.sidebar).find('#pages').css('pointer-events', 'none');
				
				window.__slider_dragging = true;
				if (window.__contentScroller) {
					window.__contentScroller.disable();
				}
			});
			thisElement.scroller.on('scrollEnd', function () {
				jQuery(sideBar.selector.sidebar).find('#pages').css('pointer-events', 'auto');

				window.volumeSliderTimer = setTimeout(function(){
					window.__slider_dragging = false;
				},100);
				jQuery('#content-scroller').css('pointer-events', 'auto');
				if (window.__contentScroller) {
					window.__contentScroller.enable();
				}
			});
			setTimeout(function () {
				thisElement.scroller.refresh();
		    }, 1);			
		
	},
	event_QUERYBUFFER : function(){
		this.fireEvent({ eventName : 'QUERYBUFFER', params : {} });
	},
	event_DELETEMESSAGE : function(id){
		this.fireEvent({ eventName : 'DELETEMESSAGE', params : { id : id} });
	},
	// define node based status
	status_TEXT : function(){
		var data = this.getNodeStatusData('TEXT');
		if (jQuery.isArray(data)){
			data = data[data.length];
		}
		return this.getNodeStatusData('TEXT');
	},
	__getFormattedDate : function(timestamp){
		var title = '';
		if ( timestamp ) {
			var dateObj = new Date( parseInt(timestamp));
			var d = dateObj.getDate();
			var m = dateObj.getMonth() + 1;
			var y = dateObj.getFullYear();
			var h = dateObj.getHours();
			var i = dateObj.getMinutes();
			title =  '' + (d <= 9 ? '0' + d : d) + '.' + (m<=9 ? '0' + m : m) + '.' + y + ' - ' + (h<=9 ? '0' + h : h) + ':' + (i<=9 ? '0' + i : i);
		}
		return title;
	}, 
});


/*
 * Message Pot
 */
MessagePot = $.klass({
	scroller: null,
	// constructor
	init: function( nodeObject, delegate ) {
		this._nodeObject = nodeObject;
		this._nodeStatus = false;
		this.delegate = delegate;
		
		this.getName = function () {
			return this._nodeObject.name;
		}
		this.getUid = function () {
			return this._nodeObject.uid;
		}
		this.getType = function () {
			return this._nodeObject.type;
		}
		this.getSelector = function() {
			return '#message-pot';
		}
		
		var thisElement = this;
		var messagePotButton = jQuery(this.getSelector());
		if (!messagePotButton.data('_init')) {
			messagePotButton.data('_init', true);
			jQuery('body').addClass('message-pot-enabled');
			messagePotButton.click(function() {
				thisElement.showMessagePot();
			});
		}
		this.contentOverlay = jQuery('#x-web-overlay')
		.click(function(e){
			if (jQuery(e.target).attr('id') == 'x-web-overlay' && thisElement.contentOverlay.find('.message-pot').length > 0 && thisElement.contentOverlay.children('.message').length < 1) {
				thisElement.hideMessagePot();
			}
		});
		
		this.initMessageContent();
	},
	state : {
		OK : '0',
		NEED_ACKNOWLEDGE : '1',
		ACKNOWLEDGED : '2'
	},
	updateNodeStatus : function(statusObject) {
		var thisElement = this;
		if (!this.messageListRequest && !this._nodeStatus) {
			this.messageListRequest = true;
			$.jStorage.set(this.getUid(), {});
			this.event_GETFOLLOWING();
		} else {
			if (statusObject && statusObject.MESSAGE && !statusObject.MESSAGE.length) {
				statusObject.MESSAGE = [statusObject.MESSAGE];
			}
		}
		
		var newMessages = statusObject.MESSAGE;
		if (newMessages && !newMessages.length) {
			newMessages = [newMessages];
		}
		jQuery.each(newMessages, function(index, obj){
			if (obj && parseInt(obj.id) > 0) {
				thisElement.setMessage(obj);
				if (obj.flag == 'created') {
					thisElement.displayMessage(obj, true);
				}
			}
		})
		
		this._nodeStatus = jQuery.extend(this._nodeStatus, {}, statusObject);
		if (!(this._nodeStatus.MESSAGE instanceof Array)) {
			this._nodeStatus.MESSAGE = [this._nodeStatus.MESSAGE];
		}
		if (thisElement.scroller) {
			setTimeout(function () {
				thisElement.scroller.refresh();
		    }, 1);			
		}
	},
	setMessage : function(messageObj) {
		var messages = this.getMessages();
		messages[messageObj.id] = messageObj;
		this.messages = messages;
	},
	getMessages : function() {
		var messages = this.messages;
		if (!messages) {
			messages = {};
		}
		return messages;
	},
	updateNodeVisuals : function() {
		var thisElement = this;
		this.updateMessages();		
		this.setMessagePotState();
	},
	updateMessages : function() {
		var thisElement = this;
		var messagePot = this.contentOverlay.find('.message-pot');
		var messages = this.getMessages();
		jQuery.each(messages, function(index, messageObject) {
			var message = messagePot.find('.message-id-'+messageObject.id);
			if (messageObject.flag != 'deleted' && !message || message.length < 1) {
				message = thisElement.addMessage(messageObject);
			} else if (message && messageObject.flag == 'deleted') {
				message.remove();
				return;
			}
			if (message) {
				message.addClass(thisElement.__getSeverityClass(messageObject.severity));
				if (messageObject.state == thisElement.state.NEED_ACKNOWLEDGE) {
					message.addClass('need-acknowledge');
					message.removeClass('acknowledged');
				} else if (messageObject.state == thisElement.state.ACKNOWLEDGED) {
					message.addClass('acknowledged');
					message.removeClass('need-acknowledge');
				} else {
					message.removeClass('acknowledged');
					message.removeClass('need-acknowledge');
				}

				var title = thisElement.__getFormattedDate(messageObject.timestamp);
				message.find('.title').html(title);	
				message.find('.description').html(messageObject.value);	

				var needAcknowledge = false;
				if (messageObject.state == thisElement.state.NEED_ACKNOWLEDGE) {
					needAcknowledge = true;
				};
				if (needAcknowledge) {
					message.addClass('need-acknowledge');
				} else {
					message.removeClass('need-acknowledge');
				}
			}
		});			
	},
	addMessage : function(messageObject) {
		var thisElement = this;
		
		var messageID = messageObject.id;
		if (messageObject.flag == 'deleted') {
			return;
		}
		
		var messagePot = this.contentOverlay.find('.message-pot');
		var scroller = messagePot.find('.scroller');
		
		var message = jQuery('<div>').addClass('message').addClass('message-id-'+messageID).prependTo(scroller);
		
		var content = jQuery('<div>').addClass('content').appendTo(message);
		var buttons = jQuery('<span>').addClass('button-container').addClass('left')
		.appendTo( content );
		
		content.append(
			jQuery('<div>').addClass('header')
			.append( jQuery('<span>').addClass('icon') )
			.append( jQuery('<span>').addClass('title').html('') )
			.append( jQuery('<span>').addClass('acknowledge') )
		)	
		.append( 
			jQuery('<div>').addClass('description-container')
			.append( jQuery('<div>').addClass('description').html('') )
		)
		.mousedown(function(e){ jQuery(this).addClass('active'); /*e.stopPropagation();*/ return true; })
		.mouseup(function(e){ jQuery(this).removeClass('active'); /*e.stopPropagation();*/ return true; })
		.mouseleave(function(e){ jQuery(this).removeClass('active'); /*e.stopPropagation();*/ return true; })
		.click(function(e) {
			var messages = thisElement.getMessages();
			var messageObj = messages[messageObject.id];
			thisElement.displayMessage(messageObj, false);
		});
		
		return message;
	},
	setMessagePotState : function() {
		var thisElement = this;
		
		var needAcknowledge = false;
		var messages = this.getMessages();
		jQuery.each(messages, function(index, messageObject) {
			if(messageObject.state == thisElement.state.NEED_ACKNOWLEDGE && messageObject.flag != 'deleted') {
				needAcknowledge = true;
				return;
			};
		});
		if (needAcknowledge) {
			jQuery('#message-pot').addClass('need-acknowledge');
		} else {
			jQuery('#message-pot').removeClass('need-acknowledge');
		}		
	},
	initMessageContent : function() {
		var thisElement = this;
		
		var messagePot = jQuery('<div>').addClass('message-pot').hide()
		.css({
			'z-index' : parseInt(this.contentOverlay.css('z-index')) + 1
		})
		.appendTo( this.contentOverlay );
		
		var scrollerId = 'message-pot-content-scroller';
		var scrollerContent = jQuery('<div>').addClass('scroller-content').attr('id', scrollerId).appendTo(messagePot);
		var scroller = jQuery('<div>').addClass('scroller').appendTo(scrollerContent);
		
		thisElement.scroller = new IScroll('#' + scrollerId, { 
			eventPassthrough: false,	
			mouseWheel: true,
			scrollbars: true,
			interactiveScrollbars: true,
			scrollX: false,
			scrollY: true,
			disableMouse: false,
			disableWheel: false,
			disableTouch: false,
			disablePointer: false,
			HWCompositing: true,
			click: true,
			bounce: false,
			// because of drag-drop of elements!!!
			useTransition: true,
			useTransform: true
		});
		thisElement.scroller.on('scrollStart', function () {
			//jQuery('#' + scroller).css('pointer-events', 'none');
		});
		thisElement.scroller.on('scrollEnd', function () {
			//jQuery('#' + scroller).css('pointer-events', 'auto');
		});
		setTimeout(function () {
			thisElement.event_GETALL();
	    }, 1000);			
	},
	showMessagePot : function() {
		var thisElement = this;
		this.contentOverlay.fadeIn();
		var messagePot = this.contentOverlay.find('.message-pot');
		messagePot.data('visible', true).show();
		if (thisElement.scroller) {
			setTimeout(function () {
				thisElement.scroller.refresh();
		    }, 1);			
		}
	},
	hideMessagePot : function() {
		this.contentOverlay.fadeOut();
		var messagePot = this.contentOverlay.find('.message-pot');
		messagePot.data('visible', false).hide();
	},
	displayMessage : function(messageObject, checkDurability) {
		
		var thisElement = this;
		
		this.contentOverlay.show();
		var messagePot = this.contentOverlay.find('.message-pot');
		if (messagePot.data('visible')) {
			messagePot.fadeTo('fast', 0.0).data('hidden', true);
		}
		
		var size = {
			width : 240,
			height : 200
		}
		
		var deleteMessage = function(messageObject) {
			messageObject.flag = 'deleted';
			thisElement.setMessage(messageObject);
			thisElement.updateMessages();
			thisElement.event_DELETE(messageObject.id);
		}
		var acknowledgeMessage = function(messageObject) {
			thisElement.event_ACKNOWLEDGE(messageObject.id);
		}
		var removeMessage = function(messageObject) {
			// scroller.destroy();
			message.remove();
			if (thisElement.contentOverlay.find('.message.node').length < 1 && !thisElement.contentOverlay.children('.message-pot').data('visible') ) {
				thisElement.hideMessagePot();
			} else if ( messagePot.data('visible') ){
				messagePot.fadeTo('fast', 1.0).data('hidden', false);
			}
		}
		
		var title = this.__getFormattedDate(messageObject.timestamp);
		var scrollerId = 'message-content-scroller-'+messageObject.id;
		
		var message = jQuery('<div>').addClass('message').addClass('message-popup').addClass('message-id-'+messageObject.id).hide()
		.addClass(thisElement.__getSeverityClass(messageObject.severity))
		.css({
			'z-index' : parseInt(this.contentOverlay.css('z-index')) + parseInt(messageObject.id) + 1,
			width : size.width + 'px',
			height : size.height + 'px',
			left : '50%',
			top : '50%',
			'margin-left' : '-' + (size.width/2) + 'px',
			'margin-top' : '-' + (size.height/2) + 'px',
		})
		.appendTo( this.contentOverlay );
		var content = jQuery('<div>').addClass('content').appendTo(message)
		.append(
			jQuery('<div>').addClass('header')
			.append( jQuery('<span>').addClass('icon') )
			.append( jQuery('<span>').addClass('title').html(title) )
		)	
		.append( 
			jQuery('<div>').addClass('description-container').attr('id', scrollerId)
			.append( jQuery('<div>').addClass('description').html( messageObject.value ) )
		)
		
		var buttons = jQuery('<span>').addClass('button-container').addClass('left')
		.append( 
			jQuery('<span>').addClass('button').addClass('button-remove').append( 
				jQuery('<span>').addClass('button-inner')
			)
			.mousedown(function(e){ jQuery(this).addClass('active'); })
			.mouseup(function(e){ jQuery(this).removeClass('active'); })
			.mouseleave(function(e){ jQuery(this).removeClass('active'); })
			.click(function(e){
				deleteMessage(messageObject);
				removeMessage(messageObject);
				e.stopPropagation();
				return true;
			})
		)
		.appendTo( message );
		
		if (messageObject.state == this.state.NEED_ACKNOWLEDGE) {
			
			message.addClass('acknowledge-needed');
			buttons.addClass('acknowledge-needed');
			
			jQuery('<span>').addClass('button').addClass('button-acknowledge').append( 
				jQuery('<span>').addClass('button-inner')
			)
			.mousedown(function(e){ jQuery(this).addClass('active'); })
			.mouseup(function(e){ jQuery(this).removeClass('active'); })
			.mouseleave(function(e){ jQuery(this).removeClass('active'); })
			.click(function(e){
				acknowledgeMessage(messageObject);
				removeMessage();
				e.stopPropagation();
				return true;
			})	
			.appendTo(buttons);
		}
		
		jQuery('<span>').addClass('button-container').addClass('right')
		.append( 
			jQuery('<span>').addClass('button').addClass('button-close').append( 
				jQuery('<span>').addClass('button-inner')
			)
			.mousedown(function(e){ jQuery(this).addClass('active'); })
			.mouseup(function(e){ jQuery(this).removeClass('active'); })
			.mouseleave(function(e){ jQuery(this).removeClass('active'); })
			.click(function(e){
				removeMessage(messageObject);
				e.stopPropagation();
				return true;
			})
		)
		.appendTo( message );
		
		thisElement.contentScroller = new IScroll('#' + scrollerId, { 
			eventPassthrough: 'abcde',	// must not be empty and not false or true because strange behaviour and error in IScroll. If false, drag/drop will not work on some browsers. If true, touch-Scroll on some browsers will not work correct
			mouseWheel: true,
			scrollbars: true,
			interactiveScrollbars: true,
			scrollX: false,
			scrollY: true,
			disableMouse: false,
			disableWheel: false,			
			bounce: false,
			bounceTime: 300,
			bounceEasing: 'circular',
		});
		setTimeout(function () {
			thisElement.contentScroller.refresh();
	    }, 1);			

		message.fadeIn();
		
		var durability = MessagePot.newMessageDisplayDuration;
		if (checkDurability && durability > 0) {
			setTimeout(function(){
				removeMessage(messageObject);
			},durability*1000)
		}
	},
	getNodeStatusData : function(_status) {
		return eval('this._nodeStatus.'+_status);
	},
	readType : function() {
		api.readType(this.getType(), false, function(response) {
			//console.log("--readType response--");
			//console.log(response);
		});
	},
	fireEvent : function(event) {
		if (this.delegate) {
			var thisElement = this;
			var name = event.eventName;
			var params = event.params;
			this.delegate.writeObject(this.getUid(), name, params, function(response) {
				thisElement.eventCallback(name, params, response);
			});
		}
	},
	eventCallback: function(eventName, params, response) {
		LOG.log('event callback: ' + eventName);
		LOG.log(response);
		
	},
	event_GETFOLLOWING : function(){
		this.fireEvent({ eventName : 'GETFOLLOWING', params : { count : '500', borderid : '0.0' } });
	},
	event_GETALL: function(){
		this.fireEvent({ eventName: 'GETALL'});
	},
	event_GET : function(){
		this.fireEvent({ eventName : 'GET', params : { id : 1 } });
	},
	event_ACKNOWLEDGE : function(id){
		this.fireEvent({ eventName : 'ACKNOWLEDGE', params : { id : id, username : this.delegate.username } });
	},
	event_DELETE : function(id){
		this.fireEvent({ eventName : 'DELETE', params : { id : id } });
	},
	status_MESSAGE : function(){
		return this.getNodeStatusData('MESSAGE');
	},
	__getFormattedDate : function(timestamp){
		var title = '';
		if ( timestamp ) {
			var dateObj = new Date( parseInt(timestamp));
			var d = dateObj.getDate();
			var m = dateObj.getMonth() + 1;
			var y = dateObj.getFullYear();
			var h = dateObj.getHours();
			var i = dateObj.getMinutes();
			title =  '' + (d <= 9 ? '0' + d : d) + '.' + (m<=9 ? '0' + m : m) + '.' + y + ' - ' + (h<=9 ? '0' + h : h) + ':' + (i<=9 ? '0' + i : i);
		}
		return title;
	},
	__getSeverityClass : function(severity){
		var severity = parseInt(severity);
		if (severity <=20) {
			return 'status-severity-info';
		}
		if (severity <=40) {
			return 'status-severity-warning';
		}
		if (severity <=80) {
			return 'status-severity-error';
		}
		return 'status-severity-fatal';
	},
	_klass: {
		newMessageDisplayDuration : 5,
	}
});

/*
 * DigitalSensor class
 */
DigitalSensor = $.klass(Node, {
	// constructor
	init: function( nodeObject ) {
		this._super( arguments, nodeObject);
	},
	// create ui elements
	initUI : function() {
		
		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		nodeElement.addClass('digital-sensor');
		if ((thisElement._nodeObject.url1) && (thisElement._nodeObject.url1.length > 0)) {
			if ((thisElement._nodeObject.url2) && (thisElement._nodeObject.url1.length > 0)) {
				// 2 user defined icons
				var _switch = jQuery('<div>').addClass('switch').html('').appendTo( nodeElement.find('.content') );
				_switch.css('background-image', 'url("' + thisElement._nodeObject.url1 + '")').css('background-size', '60px 60px').css('background-repeat', 'no-repeat');
				this.useOwnIcons = 2;
				this.ownSwitch = _switch;
			} else {
				// 1 user defined icon
				var _switch = jQuery('<div>').addClass('switch').html('').appendTo( nodeElement.find('.content') );
				_switch.css('background-image', 'url("' + thisElement._nodeObject.url1 + '")').css('background-size', '120px 60px').css('background-repeat', 'no-repeat');
				this.useOwnIcons = 1;
				this.ownSwitch = _switch;
			}
			if (nxi.isLayoutFloatMode()) {
				var params = this.getUrlVars(thisElement._nodeObject.url1);
				if (thisElement._nodeObject.url1 && params['background']) {
					_switch.css('box-shadow', 'none');
					_switch.css('-webkit-box-shadow', 'none');
					_switch.css('background-color', params['background']);
				} else {
					_switch.css('background-color', '#e1e1e1');
				}				
			}
		} else {
			jQuery('<div>').addClass('digital-state').html('').appendTo( nodeElement.find('.content') );
			this.useOwnIcons = 0;
		}
		
		this.updateNodeVisuals();
		return nodeElement;
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
		
		if (this.useOwnIcons == 2) {
			var imgElement = this.ownSwitch;
			if (this.status_STATE()) {
				imgElement.css('background-image', 'url("' + this._nodeObject.url2 + '")');
			} else {
				imgElement.css('background-image', 'url("' + this._nodeObject.url1 + '")');
			}
		} else if (this.useOwnIcons == 1) {
			var imgElement = this.ownSwitch;
			if (this.status_STATE()) {
				imgElement.css('background-position', '-60px 0px');
			} else {
				imgElement.css('background-position', '0px 0px');				
			}
		} else {
			var yepNope = [];
			yepNope.push({
				test : this.status_STATE(),
				yep : 'status-STATE-ON',
				nope : 'status-STATE-OFF'
			});
			Node.yepNope('#'+ this.getUid(), yepNope);
		}
	},
	// define node based status
	status_STATE : function(){
		return this.getNodeStatusValue('STATE');
	}
});



/*
 * MotorizedScreen class
 */
MotorizedScreen = $.klass(Actuator, {
	// constructor
	init: function( nodeObject ) {
		this._super( arguments, nodeObject);
	},
	// create ui elements
	initUI : function() {
		
		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		this.setPopupEnabled(true);
		
		var valueContainer = jQuery('<span>').addClass('value-container').appendTo( nodeElement.find('.content') );
		jQuery('<span>').addClass('motorized-pos').append( jQuery('<span>').addClass('motorized-pos-inner').html('') ).appendTo(valueContainer);
		
		var buttonContainer = jQuery('<span>').addClass('button-container').appendTo( nodeElement.find('.content') );
		jQuery('<span>').addClass('button').addClass('button-left').addClass('motorized-up').html('').click(function(e){
			if (jQuery(thisElement.getSelector()).hasClass('status-STATUS_UP-ON')) {
				thisElement.event_STOP();
			} else {
				thisElement.event_UP();
				jQuery(thisElement.getSelector()).find('.motorized-position>.slider').addClass('value-setted').slider( "value", 100 );
			}
		}).appendTo(buttonContainer); 
		jQuery('<span>').addClass('button').addClass('button-right').addClass('motorized-down').html('').click(function(e){
			if (jQuery(thisElement.getSelector()).hasClass('status-STATUS_DOWN-ON')) {
				thisElement.event_STOP();
			} else {
				thisElement.event_DOWN();
				jQuery(thisElement.getSelector()).find('.motorized-position>.slider').addClass('value-setted').slider( "value", 0 );
			}
		}).appendTo(buttonContainer); 
		
		var overlayContent = jQuery('<div>').addClass('overlay-content');
		
		var sliderContainer = jQuery('<div>').addClass('slider-container').addClass('motorized-position').addClass('vertical')
		.append( jQuery('<span>').addClass('background') )
		.append( jQuery('<span>').addClass('line') )
		.append( 
			jQuery('<span>').addClass('left')
			.mousedown(function(e){ jQuery(e.target).addClass('active'); })
			.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
			.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
			.click(function(e){
				var node = thisElement;
				node.event_SETPOS(100);
				jQuery(node.getSelector()).find('.motorized-position>.slider').addClass('value-setted').slider( "value", 0 );
			})
		) 
		.append( jQuery('<span>').addClass('right')
			.mousedown(function(e){ jQuery(e.target).addClass('active'); })
			.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
			.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
			.click(function(e){
				var node = thisElement;
				node.event_SETPOS(0);
				jQuery(node.getSelector()).find('.motorized-position>.slider').addClass('value-setted').slider( "value", 100 );
			})
		) 
		.appendTo( nodeElement.find('.popup-content') );
		
		jQuery('<div>').addClass('slider').appendTo(sliderContainer)
		.slider(
			{ 
				orientation: "vertical",
				range: "min",
				min : 0,
				max : 100,
				slide: function( event, ui ) {
					thisElement.event_SETPOS(100-ui.value);
				},
				start: function( event, ui ) {
					window.__slider_dragging = true;
					if (window.__contentScroller) {
						window.__contentScroller.disable();
					}
				},
				stop: function( event, ui ) {
					window.volumeSliderTimer = setTimeout(function(){
						window.__slider_dragging = false;
					},100);
					jQuery('#content-scroller').css('pointer-events', 'auto');
					if (window.__contentScroller) {
						window.__contentScroller.enable();
					}
				}
			}
		);
		
		this.updateNodeVisuals();
		return nodeElement;
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
		
		var yepNope = [];
		yepNope.push({
			test : this.status_STATUS_DOWN(),
			yep : 'status-STATUS_DOWN-ON',
			nope : 'status-STATUS_DOWN-OFF'
		});
		yepNope.push({
			test : this.status_STATUS_UP(),
			yep : 'status-STATUS_UP-ON',
			nope : 'status-STATUS_UP-OFF'
		});
		Node.yepNope('#'+ this.getUid(), yepNope);
		
		var posElem = jQuery(this.getSelector()).find('.motorized-pos-inner');
		var posElementHeight = posElem.height() - 6;
		var top = (posElementHeight * (this.status_POS() / 100)) - posElementHeight;
		posElem.css('top', top + 'px' );
		
		var motorizedPositionValueSetted = jQuery(this.getSelector()).find('.motorized-position>.slider').hasClass('value-setted');
		
		if (!motorizedPositionValueSetted && !window.__slider_dragging && !this.status_STATUS_DOWN() && !this.status_STATUS_UP()) {
			jQuery(this.getSelector()).find('.motorized-position>.slider').slider( "value", 100 - this.status_POS() );
		}
		if (motorizedPositionValueSetted) {
			jQuery(this.getSelector()).find('.motorized-position>.slider').removeClass('value-setted');
		}
		
	},
	// define node based events
	event_UP : function() {
		this.fireEvent({ eventName : 'UP', params : false });
	},
	event_DOWN : function() {
		this.fireEvent({ eventName : 'DOWN', params : false });
	},
	event_STOP : function() {
		this.fireEvent({ eventName : 'STOP', params : false });
	},
	event_SETPOS : function(value) {
		this.fireEvent({ eventName : 'SETPOS', params : { value : value } });
	},
	// define node based status
	status_POS : function(){
		return this.getNodeStatusValue('POS');
	},
	status_STATUS_DOWN : function(){
		return this.getNodeStatusValue('STATUS_DOWN');
	},
	status_STATUS_UP : function(){
		return this.getNodeStatusValue('STATUS_UP');
	}
});


/*
 * MotorizedBlind class
 */
MotorizedBlind = $.klass(MotorizedScreen, {
	// constructor
	init: function( nodeObject, isGroup ) {
		this._super( arguments, nodeObject);
		this.isGroup = isGroup;
	},
	// create ui elements
	initUI : function() {
		
		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		nodeElement.find('.node-state').append( jQuery('<span>').addClass('state-windalarm-on') )
		
		this.updateNodeVisuals();
		return nodeElement;
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
		
		var yepNope = [];
		yepNope.push({
			test : this.status_WINDALARM(),
			yep : 'status-WINDALARM-ON',
			nope : 'status-WINDALARM-OFF'
		});
		Node.yepNope('#'+ this.getUid(), yepNope);
		
	},
	status_WINDALARM : function(){
		return this.getNodeStatusValue('WINDALARM');
	}
});

/*
 * MotorizedSunblind class
 */
MotorizedSunblind = $.klass(MotorizedBlind, {
	// constructor
	init: function( nodeObject, isGroup ) {
		this._super( arguments, nodeObject);
		this.isGroup = isGroup;
	},
	// create ui elements
	initUI : function() {
		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		// this.updateNodeVisuals();
		return nodeElement;
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
	}
});

/*
 * MotorizedShutter class
 */
MotorizedShutter = $.klass(MotorizedBlind, {
	// constructor
	init: function( nodeObject, isGroup ) {
		this._super( arguments, nodeObject);
		this.isGroup = isGroup;
	},
	// create ui elements
	initUI : function() {
		
		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		var blades = jQuery('<div>').addClass('blades');
		for (var i=1;i<=5;i++) {
			var blade = jQuery('<span>').addClass('blade-parent').append( jQuery('<span>').addClass('blade') ); 
			blades.append(blade);
		}
		
		nodeElement.find('.motorized-pos-inner').append( blades );
		
		var overlayContent = nodeElement.find('overlay-content');
		
		var sliderContainer = jQuery('<div>').addClass('slider-container').addClass('motorized-blade-position').addClass('vertical')
		.append( jQuery('<span>').addClass('background') )
		.append( jQuery('<span>').addClass('line') )
		.append( 
			jQuery('<span>').addClass('left')
			.mousedown(function(e){ jQuery(e.target).addClass('active'); })
			.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
			.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
			.click(function(e){
				var node = thisElement;
				node.event_STOP();
				node.event_BLADE_POS(0);
				jQuery(node.getSelector()).find('.motorized-blade-position>.slider').addClass('value-setted').slider( "value", 0 );
			})
		) 
		.append( jQuery('<span>').addClass('right')
			.mousedown(function(e){ jQuery(e.target).addClass('active'); })
			.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
			.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
			.click(function(e){
				var node = thisElement;
				node.event_STOP();
				node.event_BLADE_POS(100);
				jQuery(node.getSelector()).find('.motorized-blade-position>.slider').addClass('value-setted').slider( "value", 100 );
			})
		) 
		.appendTo( nodeElement.find('.popup-content') );
		
		jQuery('<div>').addClass('slider').appendTo(sliderContainer)
		.slider(
			{ 
				orientation: "vertical",
				range: "min",
				min : 0,
				max : 100,
				step : 20,
				slide: function( event, ui ) {
					jQuery(thisElement.getSelector()).find('.motorized-blade-position>.slider').addClass('value-setted');
					thisElement.event_STOP();
					thisElement.event_BLADE_POS(ui.value);
				},
				start: function( event, ui ) {
					window.__slider_dragging = true;
					if (window.__contentScroller) {
						window.__contentScroller.disable();
					}
				},
				stop: function( event, ui ) {
					window.volumeSliderTimer = setTimeout(function(){
						window.__slider_dragging = false;
					},100);
					if (window.__contentScroller) {
						window.__contentScroller.enable();
					}
				}
			}
		);
		
		// this.updateNodeVisuals();
		return nodeElement;
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
		
		var bladeMaxHeight = jQuery(this.getSelector()).find('.blade-parent').eq(0).height();
		var bladeMinHeight = 3;
		var bladeElem = jQuery(this.getSelector()).find('.blade');
		
		var bladePos = this.status_BLADE_POS();
		bladePos = bladePos == null ? 0 : bladePos;
		
		var height = ((bladeMaxHeight-bladeMinHeight) / 100 * bladePos) + bladeMinHeight;
		bladeElem.css({	
			'height' : height + 'px',
			'top' : ((bladeMaxHeight-height)/2) + 'px',
		});
		
		var motorizedPositionValueSetted = jQuery(this.getSelector()).find('.motorized-blade-position>.slider').hasClass('value-setted');
		
		if (!motorizedPositionValueSetted && !window.__slider_dragging ) {
			jQuery(this.getSelector()).find('.motorized-blade-position>.slider').slider( "value", this.status_BLADE_POS() );
		}
		if (motorizedPositionValueSetted) {
			jQuery(this.getSelector()).find('.motorized-blade-position>.slider').removeClass('value-setted');
		}
		
	},
	event_BLADE_POS : function(value){
		this.fireEvent({ eventName : 'SETBLADE', params : { value : value } });
	},
	status_BLADE_POS : function(){
		return this.getNodeStatusValue('BLADEPOS');
	},
});


/*
 * MotorizedWindow class
 */
MotorizedWindow = $.klass(Actuator, {
	// constructor
	init: function( nodeObject, isGroup ) {
		this._super( arguments, nodeObject);
		this.isGroup = isGroup;
	},
	// create ui elements
	initUI : function() {
		
		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		this.setPopupEnabled(true);
		
		nodeElement.find('.node-state').append( jQuery('<span>').addClass('state-rainalarm-on') )
		
		var valueContainer = jQuery('<span>').addClass('value-container').appendTo( nodeElement.find('.content') );
		jQuery('<span>').addClass('motorized-pos').append( jQuery('<span>').addClass('motorized-pos-inner').append( jQuery('<span>').addClass('motorized-pos-inner-left') ).append( jQuery('<span>').addClass('motorized-pos-inner-right') ) ).appendTo( valueContainer );
		
		var buttonContainer = jQuery('<span>').addClass('button-container').appendTo( nodeElement.find('.content') );
		
		jQuery('<span>').addClass('motorized-open').addClass('button').addClass('button-left').html('').click(function(e){
			if (jQuery(thisElement.getSelector()).hasClass('status-STATUS_OPEN-ON')) {
				thisElement.event_STOP();
			} else {
				thisElement.event_DOWN();
				jQuery(thisElement.getSelector()).find('.motorized-position>.slider').addClass('value-setted').slider( "value", 100 );
			}
		}).appendTo(buttonContainer);
		jQuery('<span>').addClass('motorized-close').addClass('button').addClass('button-right').html('').click(function(e){
			if (jQuery(thisElement.getSelector()).hasClass('status-STATUS_CLOSE-ON')) {
				thisElement.event_STOP();
			} else {
				thisElement.event_UP();
				jQuery(thisElement.getSelector()).find('.motorized-position>.slider').addClass('value-setted').slider( "value", 0 );
			}
		}).appendTo(buttonContainer);
		
		var overlayContent = jQuery('<div>').addClass('overlay-content');
		
		var sliderContainer = jQuery('<div>').addClass('slider-container').addClass('motorized-position')
		.append( jQuery('<span>').addClass('background') )
		.append( jQuery('<span>').addClass('line') )
		.append( 
			jQuery('<span>').addClass('left')
			.mousedown(function(e){ jQuery(e.target).addClass('active'); })
			.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
			.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
			.click(function(e){
				var node = thisElement;
				node.event_SETPOS(0);
				jQuery(node.getSelector()).find('.motorized-position>.slider').addClass('value-setted').slider( "value", 0 );
			})
		) 
		.append( jQuery('<span>').addClass('right')
			.mousedown(function(e){ jQuery(e.target).addClass('active'); })
			.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
			.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
			.click(function(e){
				var node = thisElement;
				node.event_SETPOS(100);
				jQuery(node.getSelector()).find('.motorized-position>.slider').addClass('value-setted').slider( "value", 100 );
			})
		) 
		.appendTo( nodeElement.find('.popup-content') );
		
		jQuery('<div>').addClass('slider').appendTo(sliderContainer)
		.slider(
			{ 
				orientation: "horizontal",
				range: "min",
				min : 0,
				max : 100,
				slide: function( event, ui ) {
					// thisElement.event_SETPOS(ui.value);
				},
				start: function( event, ui ) {
					window.__slider_dragging = true;
					if (window.__contentScroller) {
						window.__contentScroller.disable();
					}
				},
				stop: function( event, ui ) {
					window.volumeSliderTimer = setTimeout(function(){
						window.__slider_dragging = false;
					},100);
					jQuery(thisElement.getSelector()).find('.motorized-position>.slider').addClass('value-setted');
					thisElement.event_SETPOS(ui.value);
					if (window.__contentScroller) {
						window.__contentScroller.enable();
					}
				}
			}
		);
				
		// this.updateNodeVisuals();
		return nodeElement;
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
		
		var yepNope = [];
		yepNope.push({
			test : this.status_STATUS_UP(),
			yep : 'status-STATUS_CLOSE-ON',
			nope : 'status-STATUS_CLOSE-OFF'
		});
		yepNope.push({
			test : this.status_STATUS_DOWN(),
			yep : 'status-STATUS_OPEN-ON',
			nope : 'status-STATUS_OPEN-OFF'
		});
		yepNope.push({
			test : this.status_BLADE_RAINALARM(),
			yep : 'status-RAINALARM-ON',
			nope : 'status-RAINALARM-OFF'
		});
		Node.yepNope('#'+ this.getUid(), yepNope);
		
		var posElem = jQuery(this.getSelector()).find('.motorized-pos-inner');
		var posElementWidth = (posElem.width() / 2) - 3;
		var margin = (posElementWidth * (this.status_POS() / 100)) + posElementWidth +3;
		jQuery(this.getSelector()).find('.motorized-pos-inner-left').css('left', margin + 'px');
		jQuery(this.getSelector()).find('.motorized-pos-inner-right').css('right', margin + 'px');
		
		var motorizedPositionValueSetted = jQuery(this.getSelector()).find('.motorized-position>.slider').hasClass('value-setted');
		
		if (!motorizedPositionValueSetted && !window.__slider_dragging && !this.status_STATUS_DOWN() && !this.status_STATUS_UP()) {
			jQuery(this.getSelector()).find('.motorized-position>.slider').slider( "value", this.status_POS() );
		}
		if (motorizedPositionValueSetted) {
			jQuery(this.getSelector()).find('.motorized-position>.slider').removeClass('value-setted');
		}
	},
	// define node based events
	event_UP : function() {
		this.fireEvent({ eventName : 'UP', params : false });
	},
	event_DOWN : function() {
		this.fireEvent({ eventName : 'DOWN', params : false });
	},
	event_STOP : function() {
		this.fireEvent({ eventName : 'STOP', params : false });
	},
	event_SETPOS : function(value) {
		this.fireEvent({ eventName : 'SETPOS', params : { value : value } });
	},
	// define node based status
	status_POS : function(){
		return this.getNodeStatusValue('POS');
	},
	status_STATUS_DOWN : function(){
		return this.getNodeStatusValue('STATUS_DOWN');
	},
	status_STATUS_UP : function(){
		return this.getNodeStatusValue('STATUS_UP');
	},
	status_BLADE_RAINALARM : function(){
		return this.getNodeStatusValue('RAINALARM');
	},
});


/*
 * MotorizedCurtain class
 */
MotorizedCurtain = $.klass(Actuator, {
	// constructor
	init: function( nodeObject, isGroup ) {
		this._super( arguments, nodeObject);
		this.isGroup = isGroup;
	},
	// create ui elements
	initUI : function() {
		
		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		this.setPopupEnabled(true);
		
		nodeElement.find('.node-state').append( jQuery('<span>').addClass('state-rainalarm-on') )
		
		var valueContainer = jQuery('<span>').addClass('value-container').appendTo( nodeElement.find('.content') );
		jQuery('<span>').addClass('motorized-pos')
		.append( 
			jQuery('<span>').addClass('motorized-pos-inner')
			.append( jQuery('<span>').addClass('motorized-pos-inner-left') )
			.append( jQuery('<span>').addClass('motorized-pos-inner-right') )
		).appendTo( valueContainer );
		
		var buttonContainer = jQuery('<span>').addClass('button-container').appendTo( nodeElement.find('.content') );
		
		jQuery('<span>').addClass('motorized-open').addClass('button').addClass('button-left').html('').click(function(e){
			if (jQuery(thisElement.getSelector()).hasClass('status-STATUS_OPEN-ON')) {
				thisElement.event_STOP();
			} else {
				thisElement.event_UP();
				jQuery(thisElement.getSelector()).find('.motorized-position>.slider').addClass('value-setted').slider( "value", 0 );
			}
		}).appendTo(buttonContainer); 
		jQuery('<span>').addClass('motorized-close').addClass('button').addClass('button-right').html('').click(function(e){
			if (jQuery(thisElement.getSelector()).hasClass('status-STATUS_CLOSE-ON')) {
				thisElement.event_STOP();
			} else {
				thisElement.event_DOWN();
				jQuery(thisElement.getSelector()).find('.motorized-position>.slider').addClass('value-setted').slider( "value", 100 );
			}
		}).appendTo(buttonContainer);
		
		
		var overlayContent = jQuery('<div>').addClass('overlay-content');
		
		var sliderContainer = jQuery('<div>').addClass('slider-container').addClass('motorized-position')
		.append( jQuery('<span>').addClass('background') )
		.append( jQuery('<span>').addClass('line') )
		.append( 
			jQuery('<span>').addClass('left')
			.mousedown(function(e){ jQuery(e.target).addClass('active'); })
			.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
			.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
			.click(function(e){
				var node = thisElement;
				node.event_SETPOS(0);
				jQuery(node.getSelector()).find('.motorized-position>.slider').addClass('value-setted').slider( "value", 0 );
			})
		) 
		.append( jQuery('<span>').addClass('right')
			.mousedown(function(e){ jQuery(e.target).addClass('active'); })
			.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
			.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
			.click(function(e){
				var node = thisElement;
				node.event_SETPOS(100);
				jQuery(node.getSelector()).find('.motorized-position>.slider').addClass('value-setted').slider( "value", 100 );
			})
		) 
		.appendTo( nodeElement.find('.popup-content') );
		
		jQuery('<div>').addClass('slider').appendTo(sliderContainer)
		.slider(
			{ 
				orientation: "horizontal",
				range: "min",
				min : 0,
				max : 100,
				slide: function( event, ui ) {
					// thisElement.event_SETPOS(ui.value);
				},
				start: function( event, ui ) {
					window.__slider_dragging = true;
					if (window.__contentScroller) {
						window.__contentScroller.disable();
					}
				},
				stop: function( event, ui ) {
					window.volumeSliderTimer = setTimeout(function(){
						window.__slider_dragging = false;
					},100);
					jQuery(thisElement.getSelector()).find('.motorized-position>.slider').addClass('value-setted');
					thisElement.event_SETPOS(ui.value);
					if (window.__contentScroller) {
						window.__contentScroller.enable();
					}
				}
			}
		); 
				
		// this.updateNodeVisuals();
		return nodeElement;
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
		
		var yepNope = [];
		yepNope.push({
			test : this.status_STATUS_DOWN(),
			yep : 'status-STATUS_CLOSE-ON',
			nope : 'status-STATUS_CLOSE-OFF'
		});
		yepNope.push({
			test : this.status_STATUS_UP(),
			yep : 'status-STATUS_OPEN-ON',
			nope : 'status-STATUS_OPEN-OFF'
		});
		Node.yepNope('#'+ this.getUid(), yepNope);
		
		var posElem = jQuery(this.getSelector()).find('.motorized-pos-inner');
		var posElementWidth = (posElem.width() / 2) - 3;
		var margin = (posElementWidth * (this.status_POS() / 100)) - posElementWidth;
		jQuery(this.getSelector()).find('.motorized-pos-inner-left').css('left', margin + 'px');
		jQuery(this.getSelector()).find('.motorized-pos-inner-right').css('right', margin + 'px');
		
		var motorizedPositionValueSetted = jQuery(this.getSelector()).find('.motorized-position>.slider').hasClass('value-setted');
		
		if (!motorizedPositionValueSetted && !window.__slider_dragging && !this.status_STATUS_DOWN() && !this.status_STATUS_UP()) {
			jQuery(this.getSelector()).find('.motorized-position>.slider').slider( "value", this.status_POS() );
		}
		if (motorizedPositionValueSetted) {
			jQuery(this.getSelector()).find('.motorized-position>.slider').removeClass('value-setted');
		}
		
	},
	// define node based events
	event_UP : function() {
		this.fireEvent({ eventName : 'UP', params : false });
	},
	event_DOWN : function() {
		this.fireEvent({ eventName : 'DOWN', params : false });
	},
	event_STOP : function() {
		this.fireEvent({ eventName : 'STOP', params : false });
	},
	event_SETPOS : function(value) {
		this.fireEvent({ eventName : 'SETPOS', params : { value : value } });
	},
	// define node based status
	status_POS : function(){
		return this.getNodeStatusValue('POS');
	},
	status_STATUS_DOWN : function(){
		return this.getNodeStatusValue('STATUS_DOWN');
	},
	status_STATUS_UP : function(){
		return this.getNodeStatusValue('STATUS_UP');
	}
});


/*
 * Camera class
 */
Camera = $.klass(Node, {
	tick: false,
	
	// constructor
	init: function( nodeObject ) {
		this._super( arguments, nodeObject);
	},
	// create ui elements
	initUI : function() {
		
		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		var src = this.status_ipchanged();
		
		jQuery('<div>').addClass('camera-container')
		.appendTo( nodeElement.find('.content') )
		.append(
			jQuery('<img>').attr('src', src).css('width', '100%')
			.one('load', function() {
				thisElement.updateCameraImagePosition();
			}).bind('click', function() {
				if (!thisElement.isFullscreenMode()) {
					thisElement.setFullscreenMode(true);
				} else {
					thisElement.setFullscreenMode(false);
				}
				thisElement.updateNodeVisuals();
			})
		);
		
		this.updateNodeVisuals();
		
		return nodeElement;
	},
	// update ui elements
	updateNodeVisuals : function() {
		var thisElement = this;
		this._super( arguments);
		jQuery(this.getSelector()).find('img').attr('src', this.status_ipchanged() );
		if(this.status_ipchanged() && this.status_ipchanged().indexOf("/jpgproxy/") != -1) {
			var addr = this.status_ipchanged();
			var tickcount = 0;
			var imgElement = $(this.getSelector()).find('img');
			var req = $.ajax({ 
				url : addr.substr(addr.indexOf("/jpgproxy/"), addr.length) + "?d=" + ++tickcount,
				async : true,
				cache : false,
			}).done(function(data) {
				if(thisElement.tick) clearInterval(thisElement.tick);
				thisElement.tick = setInterval(function() {	
					imgElement.attr("src", addr + "?d=" + ++tickcount);
				}, req.getResponseHeader("Interval"));			
			});
		}
		this.updateCameraImagePosition();
	},
	centerNodeOnFullscreenMode: function() {
		this._super( arguments);
		this.updateCameraImagePosition();
	},
	updateCameraImagePosition: function() {
		var container = jQuery(this.getSelector()).find('.camera-container');
		var image = container.find('img');
		var containerWidth = container.width();
		var containerHeight = container.height();
		var imageWidth = image.width();
		var imageHeight = image.height();
		
		var marginLeft = 0, marginTop = 0;
		
		marginLeft = (containerWidth - imageWidth) /2;
		marginTop = (containerHeight - imageHeight) /2;
		
		image.css({
			'margin-left' : marginLeft + 'px',
			'margin-top' : marginTop + 'px',
		});
		
	},
	// define node based status
	status_ipchanged : function(){
		return this.getNodeStatusValue('ipchanged');
	}
});


/*
 * TempSensor class
 */
TempSensor = $.klass(Node, {
	// constructor
	init: function( nodeObject ) {
		this._super( arguments, nodeObject);
	},
	// create ui elements
	initUI : function() {
		
		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		nodeElement.addClass('temp-sensor');
		jQuery('<div>').addClass('value').html('').appendTo(nodeElement.find('.content'));
		
		this.updateNodeVisuals();
		return nodeElement;
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
		
		var _value = "";
		var _unit = "";
		
		var value = this.status_TEMPERATURE_OUT();
		if (value && value.value.text) {
			_value = parseFloat(value.value).toFixed(1).replace(".", ",");
		} else if (value && value.value) {
			_value = parseFloat(value.value).toFixed(1).replace(".", ",");
		}
		if (value && value.value && value.value.unit && jQuery.trim(value.value.unit) != "") {
			_unit = jQuery.trim(value.value.unit);
		}
		jQuery(this.getSelector()).find('.value').html( _value + _unit );
	},
	// define node based status
	status_TEMPERATURE_OUT : function(){
		var data = this.getNodeStatusData('TEMPERATURE_OUT');
		if (jQuery.isArray(data)){
			data = data[data.length-1];
		}
		return data;
	}
});


/*
 * Heatinglogic class
 */
Heatinglogic = $.klass(Node, {
	// constructor
	init: function( nodeObject) {
		this._super( arguments, nodeObject);
	},
	// create ui elements
	initUI : function() {
		
		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		this.setPopupEnabled(true);
		
		nodeElement.addClass('heating-logic');
		
		var valueContainer = jQuery('<span>').addClass('value-container').addClass('target-value').appendTo( nodeElement.find('.content') );
		jQuery('<span>').addClass('heatinglogic-value').append( jQuery('<span>').addClass('heatinglogic-value-inner').html('') ).appendTo(valueContainer);
		
		var buttonContainer = jQuery('<span>').addClass('button-container').appendTo( nodeElement.find('.content') );
		
		jQuery('<span>').addClass('button').addClass('button-left').addClass('heatinglogic-minus').html('')
		.mousedown(function(e){ jQuery(e.target).addClass('active'); })
		.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
		.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
		.click(function(e){
			// var button = jQuery(this).addClass('active');
			
			var targetValue = parseFloat(nodeElement.attr('value'));
			if (isNaN(targetValue)) {
				targetValue = 0;
			}
			thisElement.event_TARGETVALUE(targetValue-0.5);
		}).appendTo(buttonContainer);
		jQuery('<span>').addClass('button').addClass('button-right').addClass('heatinglogic-plus').html('')
		.mousedown(function(e){ jQuery(e.target).addClass('active'); })
		.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
		.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
		.click(function(e){
			var targetValue = parseFloat(nodeElement.attr('value'));
			if (isNaN(targetValue)) {
				targetValue = 0;
			}
			thisElement.event_TARGETVALUE(targetValue+0.5);
		}).appendTo(buttonContainer);
		
		var popupContent = nodeElement.find('.popup-content');
		
		var targetValueContainer = jQuery('<span>').addClass('value-container').addClass('target-value').appendTo(popupContent);
		jQuery('<span>').addClass('heatinglogic-value').append( jQuery('<span>').addClass('heatinglogic-value-inner').html('') ).appendTo(targetValueContainer);
		
		var currentValueContainer = jQuery('<span>').addClass('value-container').addClass('current-value').append( jQuery('<span>').addClass('heatinglogic-value-inner') ).appendTo(popupContent);
		
		jQuery('<div>').addClass('heating-mode-button-container')
		.append( jQuery('<span>').addClass('heating-mode-button').addClass('heating-mode-standard').click(function(e){ thisElement.event_HEATINGMODE(thisElement.heatingModes.HEATINGMODE_STANDARD) }) )
		.append( jQuery('<span>').addClass('heating-mode-button').addClass('heating-mode-comfort').click(function(e){ thisElement.event_HEATINGMODE(thisElement.heatingModes.HEATINGMODE_COMFORT) }) )
		.append( jQuery('<span>').addClass('heating-mode-button').addClass('heating-mode-night').click(function(e){ thisElement.event_HEATINGMODE(thisElement.heatingModes.HEATINGMODE_NIGHT) }) )
		.append( jQuery('<span>').addClass('heating-mode-button').addClass('heating-mode-frostprotection').click(function(e){ thisElement.event_HEATINGMODE(thisElement.heatingModes.HEATINGMODE_FROSTPROTECTION) }) )
		.appendTo( popupContent );
		
		this.updateNodeVisuals();
		return nodeElement;
	},
	heatingModes : {
		HEATINGMODE_STANDARD : 0,
	 	HEATINGMODE_NIGHT : 1,
		HEATINGMODE_COMFORT : 2,
		HEATINGMODE_FROSTPROTECTION : 3
	},
	
	updateNodeVisuals : function() {
		this._super( arguments);
		var targetValue = this.status_TARGETVALUE();
		var value = ''; var unit = '';
		if (targetValue && targetValue.value) {
			value = targetValue.value.text;
			unit = targetValue.value.unit;
		}
		jQuery(this.getSelector()).attr('unit', unit).attr('value', value).find('.target-value .heatinglogic-value-inner').html( parseFloat(value).toFixed(1).replace(".", ",") + '' + unit );
		
		value=null;
		var currentValue = this.status_CURRENTVALUE();
		if (currentValue && currentValue.value) {
			value = currentValue.value.text;
			if(isNaN(value)) value = "- ";
			else value = parseFloat(value).toFixed(1).replace(".", ",");
			unit = currentValue.value.unit;
		}
		jQuery(this.getSelector()) .attr('unit', unit) .find('.current-value .heatinglogic-value-inner').html( value + unit );
		
		var currentModeType = '';
		var currentValue = $(this.getSelector()).find('.value-container.current-value').removeClass("heat").removeClass("frost");
		var coolOrHeat = this.status_MODE();
		if(coolOrHeat != undefined && coolOrHeat != null) {
			if(coolOrHeat) currentValue.addClass("frost");
			else currentValue.addClass("heat");
		}
		switch(parseInt(this.status_HEATINGMODE())) {
			case this.heatingModes.HEATINGMODE_NIGHT:
				currentModeType = 'night';
		  		break;
			case this.heatingModes.HEATINGMODE_COMFORT:
				currentModeType = 'comfort';
		  		break;
			case this.heatingModes.HEATINGMODE_FROSTPROTECTION:
				currentModeType = 'frostprotection';
		  		break;		
			case this.heatingModes.HEATINGMODE_STANDARD:
			default:
				currentModeType = 'standard';
		}
		
		var currentMode = jQuery(this.getSelector()).attr('currentMode');
		var newMode = 'heating-mode-' + currentModeType;
		if (currentMode != newMode ) {
			jQuery(this.getSelector()).removeClass(currentMode).addClass(newMode).attr('currentMode', newMode);
		}
		jQuery(this.getSelector()).find('.heating-mode-button').removeClass('active');
		jQuery(this.getSelector()).find('.heating-mode-button.heating-mode-' + currentModeType).addClass('active');
		
	},
	
	// define node based events
	event_TARGETVALUE : function(newValue) {
		this.fireEvent({ eventName : 'TARGETVALUE', params : { value : newValue } });
	},
	event_HEATINGMODE : function(newValue) {
		this.fireEvent({ eventName : 'HEATINGMODE', params : { value : newValue } });
	},
	// define node based status
	status_TARGETVALUE : function(){
		var data = this.getNodeStatusData('TARGETVALUE');
		if (jQuery.isArray(data)) {
			data = data[data.length-1];
		}
		return data;
	},
	status_CURRENTVALUE : function(){
		var data = this.getNodeStatusData('CURRENTVALUE');
		if (jQuery.isArray(data)) {
			data = data[data.length-1];
		}
		return data;
	},
	status_HEATINGMODE : function(){
		return this.getNodeStatusValue('HEATINGMODE');
	},
	status_MODE: function() {
		return this.getNodeStatusValue("MODE");
	}
	
	
	
	
});

/* SchedulerNode */

SchedulerNode = $.klass(Node, {
	// constructor
	init: function( nodeObject ) {
		this._super( arguments, nodeObject);
	},
	// create ui elements
	initUI : function() {
		
		var thisElement = this;
		var nodeElement = this._super( arguments);
		
		this.setPopupEnabled(true);
		
		nodeElement.addClass('scheduler');
		
		jQuery('<div>').addClass('value').appendTo(nodeElement.find('.content'));
		nodeElement.find('.content').css('height', 'auto');
		jQuery('<div>').addClass('list-container').attr('id', 'scheduler-list').append(
			jQuery('<div>').addClass('list')
		)
		.appendTo(nodeElement.find('.content'));
		
		/*
		 * this.listScroller = new iScroll('scheduler-list', { hScrollbar:
		 * false, vScrollbar: true, handleClick : false, bounce : false,
		 * hideScrollbar:false, checkDOMChanges : true, scrollbarClass :
		 * 'scrollbar-sidebar', onScrollEnd: function () {
		 * jQuery(thisElement.getSelector()).find('.action-block').css('pointer-events',
		 * 'auto'); }, onScrollMove : function () {
		 * jQuery(thisElement.getSelector()).find('.action-block').css('pointer-events',
		 * 'none'); } });
		 */
		
		this.updateNodeVisuals();
		return nodeElement;
	},
	days : [
		{ title : "MO", day: 2 },
		{ title : "TU", day: 3 },
		{ title : "WE", day: 4 },
		{ title : "TH", day: 5 },
		{ title : "FR", day: 6 },
		{ title : "SA", day: 7 },
		{ title : "SU", day: 1 },
	],
	setList: function() {
		
		var thisElement = this;
		var definition = this.status_DEFINITION();
		
		var days = thisElement.days;
		
		var deleteItemHandler = function(e) {
			var id = jQuery(e.target).parents('.item').attr('item_id');
			thisElement.event_DELETETIME(id);
		}
		var newItemHandler = function(e) {
			var trigger = jQuery(e.target).parents('.action-block').attr('name');
			thisElement.event_ADDTIME(trigger, '0 0 12 * * *');
		}
		
		var editTimeHandler = function(e) {
			var id = jQuery(e.target).parents('.item').attr('item_id');
			thisElement.editTime(id);
		}
		var editDaysHandler = function(e) {
			var id = jQuery(e.target).parents('.item').attr('item_id');
			thisElement.editDays(id);
		}
		
		if (definition && definition.length > 0) {
			var listContainer = jQuery(this.getSelector()).find('.list').html('');
			
			jQuery.each(definition, function(index, obj) {
				
				var actionBlock = false;
				listContainer.find('.action-block').each(function(index, actionBlockItem) {
					if ( jQuery(actionBlockItem).attr('name') == obj.name ) {
						actionBlock = jQuery(actionBlockItem);
						return false;
					}
				});
				
				if (!actionBlock) {
					actionBlock = jQuery('<div>').addClass('action-block')
					.append( jQuery('<span>').addClass('title').html(obj.name) )
					.append( jQuery('<span>').addClass('button-container').append( 
						jQuery('<span>').addClass('button').addClass('button-new').append( 
							jQuery('<span>').addClass('button-inner')).click(newItemHandler)
						)
						.mousedown(function(e){ jQuery(e.target).parent().addClass('active'); })
						.mouseup(function(e){ jQuery(e.target).parent().removeClass('active'); })
						.mouseleave(function(e){ jQuery(e.target).parent().removeClass('active'); })
					)
					.attr('name', obj.name)
					.appendTo(listContainer);
				}
				
				var timeString = obj.time;
				if (timeString && timeString.length > 5) {
					timeString = timeString.substring(0,5);
				} else {
					timeString = '-';
				}
				
				var daysString = '';
				if (obj.days && obj.days.length > 0) {
					jQuery.each(thisElement.days, function(index, day) {
						if (obj.days.indexOf(day.day) >= 0) {
							if (daysString != '') {
								daysString = daysString + ' ';
							}
							daysString = daysString + day.title;
						};
					});
				}
				
				var item = jQuery('<div>').addClass('item').attr('item_id', obj.id).appendTo( actionBlock );
				jQuery('<span>').addClass('time')
				.append( jQuery('<span>').addClass('inner-value').html(timeString) )
				.append( jQuery('<span>').addClass('icon') )
				.unbind("click")
				.click(editTimeHandler).appendTo( item );	
							
				jQuery('<span>').addClass('days')
				.append( jQuery('<span>').addClass('inner-value').html(daysString) )
				.append( jQuery('<span>').addClass('icon') )
				.click(editDaysHandler).appendTo( item );
				jQuery('<span>').addClass('button-container').append( 
					jQuery('<span>').addClass('button').addClass('button-remove').append( 
						jQuery('<span>').addClass('button-inner')
					)
					.mousedown(function(e){ jQuery(e.target).parent().addClass('active'); })
					.mouseup(function(e){ jQuery(e.target).parent().removeClass('active'); })
					.mouseleave(function(e){ jQuery(e.target).parent().removeClass('active'); })
					.click(deleteItemHandler)
				).appendTo( item );				
			});
			
			/*
			 * jQuery(listContainer).find('.action-block').each(function(){ if (
			 * jQuery(this).find('.item').length <= 1 ) {
			 * jQuery(this).find('.item').eq(0).find('.button-container').fadeTo(1,0.0).css('pointer-events',
			 * 'none'); } else{
			 * jQuery(this).find('.item').eq(0).find('.button-container').fadeTo(1,1.0).css('pointer-events',
			 * 'auto'); } });
			 */
			
		} else {
			jQuery(this.getSelector()).find('.list').html('-');
		}
		
		
	},
	editTime:function(id){
		
		var thisElement = this;
		
		var item = false;
		var definition = this.status_DEFINITION();
		jQuery.each(definition, function(index, obj) {
			if (parseInt(obj.id) == parseInt(id)) {
				item = obj;
				return false;
			}
		});
		
		var hourPlusHandle = function() {
			var currentValue = parseInt(jQuery(thisElement.getSelector()).find('.value-hour').text());
			var newValue = currentValue < 23 ? currentValue+1 : 0;
			newValue = newValue < 10 ? '0' + newValue : '' + newValue;
			jQuery(thisElement.getSelector()).find('.value-hour').html(newValue);
		}
		var hourMinusHandle = function() {
			var currentValue = parseInt(jQuery(thisElement.getSelector()).find('.value-hour').text());
			var newValue = currentValue > 0 ? currentValue-1 : 23;
			newValue = newValue < 10 ? '0' + newValue : '' + newValue;
			jQuery(thisElement.getSelector()).find('.value-hour').html(newValue);
		}
		var minutePlusHandle = function() {
			var currentValue = parseInt(jQuery(thisElement.getSelector()).find('.value-minute').text());
			var newValue = currentValue < 59 ? currentValue+1 : 0;
			newValue = newValue < 10 ? '0' + newValue : '' + newValue;
			jQuery(thisElement.getSelector()).find('.value-minute').html(newValue);
		}
		var minuteMinusHandle = function() {
			var currentValue = parseInt(jQuery(thisElement.getSelector()).find('.value-minute').text());
			var newValue = currentValue > 0 ? currentValue-1 : 59;
			newValue = newValue < 10 ? '0' + newValue : '' + newValue;
			jQuery(thisElement.getSelector()).find('.value-minute').html(newValue);
		}
		
		var setEditMode = function(isEditMode) {
			if (isEditMode) {
				jQuery(thisElement.getSelector()).find('.node-header').html(item.name);
				jQuery(thisElement.getSelector()).addClass('edit-mode');
				jQuery(thisElement.getSelector()).find('.content').hide();
				jQuery(thisElement.getSelector()).find('.popup-button').hide();
				jQuery(thisElement.getSelector()).find('.popup-content').show();
			} else {
				jQuery(thisElement.getSelector()).find('.popup-content').html('');
				jQuery(thisElement.getSelector()).find('.node-header').html( thisElement.getName() );
				jQuery(thisElement.getSelector()).removeClass('edit-mode');
				jQuery(thisElement.getSelector()).find('.content').show();
				jQuery(thisElement.getSelector()).find('.popup-button').show();
				jQuery(thisElement.getSelector()).find('.popup-content').hide();
			}
		}
		
		setEditMode(true);
		
		var hour = item.time.substring(0,2);
		if (!hour || jQuery.trim(hour) == "") {
			hour = '12';
		}
		var minute = item.time.substring(3,5);
		if (!minute || jQuery.trim(minute) == "") {
			minute = '00';
		}
		
		var popupContent = jQuery('<div>').addClass('edit-time').appendTo( jQuery(thisElement.getSelector()).find('.popup-content') );
		
		var plusButtons = jQuery('<div>').addClass('line-item').appendTo(popupContent);
		jQuery('<span>').addClass('button-container')
		.click( hourPlusHandle )
		.mousedown(function(e){ jQuery(e.target).parent().addClass('active'); })
		.mouseup(function(e){ jQuery(e.target).parent().removeClass('active'); })
		.mouseleave(function(e){ jQuery(e.target).parent().removeClass('active'); })
		.append( 
			jQuery('<span>').addClass('button').addClass('button-plus').addClass('button-hour-plus')
			.append( jQuery('<span>').addClass('button-inner') )
		)
		.appendTo( plusButtons );
		
		jQuery('<span>').addClass('button-container')
		.mousedown(function(e){ jQuery(e.target).parent().addClass('active'); })
		.mouseup(function(e){ jQuery(e.target).parent().removeClass('active'); })
		.mouseleave(function(e){ jQuery(e.target).parent().removeClass('active'); })
		.click(minutePlusHandle)
		.append( 
			jQuery('<span>').addClass('button').addClass('button-plus').addClass('button-minute-plus')
			.append( jQuery('<span>').addClass('button-inner') )
		)
		.appendTo( plusButtons );
		
		var values = jQuery('<div>').addClass('line-item').appendTo(popupContent)
		.append( jQuery('<span>').addClass('time-value').addClass('value-hour').html( hour ) )
		.append( jQuery('<span>').addClass('time-value').addClass('value-middle').html(':') )
		.append( jQuery('<span>').addClass('time-value').addClass('value-minute').html( minute ) )

		var minusButtons = jQuery('<div>').addClass('line-item').appendTo(popupContent);
		jQuery('<span>').addClass('button-container')
		.click(hourMinusHandle)
		.mousedown(function(e){ jQuery(e.target).parent().addClass('active'); })
		.mouseup(function(e){ jQuery(e.target).parent().removeClass('active'); })
		.mouseleave(function(e){ jQuery(e.target).parent().removeClass('active'); })
		.append( 
			jQuery('<span>').addClass('button').addClass('button-minus').addClass('button-hour-minus')
			.append( jQuery('<span>').addClass('button-inner'))
		)
		.appendTo( minusButtons );
		
		jQuery('<span>').addClass('button-container')
		.click(minuteMinusHandle)
		.mousedown(function(e){ jQuery(e.target).parent().addClass('active'); })
		.mouseup(function(e){ jQuery(e.target).parent().removeClass('active'); })
		.mouseleave(function(e){ jQuery(e.target).parent().removeClass('active'); })
		.append( 
			jQuery('<span>').addClass('button').addClass('button-minus').addClass('button-minute-minus')
			.append( jQuery('<span>').addClass('button-inner'))
		)
		.appendTo( minusButtons );
		
		var actionButtons = jQuery('<div>').addClass('line-item').appendTo(popupContent);
		jQuery('<span>').addClass('button-container').append( jQuery('<span>').addClass('button').addClass('button-cancel').append( jQuery('<span>').addClass('button-inner'))
		.mousedown(function(e){ jQuery(e.target).parent().addClass('active'); })
		.mouseup(function(e){ jQuery(e.target).parent().removeClass('active'); })
		.mouseleave(function(e){ jQuery(e.target).parent().removeClass('active'); })
		.click(function() {
			setEditMode(false);
		})).appendTo( actionButtons );
		
		jQuery('<span>').addClass('button-container').append( jQuery('<span>').addClass('button').addClass('button-save').append( jQuery('<span>').addClass('button-inner'))
		.mousedown(function(e){ jQuery(e.target).parent().addClass('active'); })
		.mouseup(function(e){ jQuery(e.target).parent().removeClass('active'); })
		.mouseleave(function(e){ jQuery(e.target).parent().removeClass('active'); })
		.click(function() {
			
			var hourValue = parseInt(jQuery(thisElement.getSelector()).find('.value-hour').text());
			var minuteValue = parseInt(jQuery(thisElement.getSelector()).find('.value-minute').text());
			
			var days = [];
			jQuery.each(item.days, function(index, obj){
				days.push(obj);
			});
			
			thisElement.event_SETTIME(id, '0 ' + minuteValue + ' ' + hourValue + ' * * ' + days.join() );
			setEditMode(false);
			
		})).appendTo( actionButtons );
		
	},
	editDays:function(id){
		
		var thisElement = this;
		
		var item = false;
		var definition = this.status_DEFINITION();
		jQuery.each(definition, function(index, obj) {
			if (parseInt(obj.id) == parseInt(id)) {
				item = obj;
				return false;
			}
		});
		
		var dayClickHandle = function(e) {
			
			if (jQuery(this).hasClass('active')) {
				jQuery(this).removeClass('active');
			} else {
				jQuery(this).addClass('active');
			}
			setSelectedDays();
		}
		
		var setSelectedDays = function() {
			var days = getSelectedDays();
			var daysString = '';
			if (days && days.length > 0) {
				jQuery.each(thisElement.days, function(index, day) {
					if (days.indexOf(day.day) >= 0) {
						if (daysString != '') {
							daysString = daysString + ' ';
						}
						daysString = daysString + day.title;
					};
				});
			}
			jQuery(thisElement.getSelector()).find('.edit-days .inner-value').html( daysString );
		}
		
		var getSelectedDays = function() {
			var days = [];
			jQuery(thisElement.getSelector()).find('.button-day.active').each(function(index, element){
				days.push( parseInt(jQuery(element).attr('day_value')) );
			});
			return days;
		}
				
		var setEditMode = function(isEditMode) {
			if (isEditMode) {
				jQuery(thisElement.getSelector()).find('.node-header').html(item.name);
				jQuery(thisElement.getSelector()).addClass('edit-mode');
				jQuery(thisElement.getSelector()).find('.content').hide();
				jQuery(thisElement.getSelector()).find('.popup-button').hide();
				jQuery(thisElement.getSelector()).find('.popup-content').show();
			} else {
				popupContent.html('');
				jQuery(thisElement.getSelector()).find('.node-header').html( thisElement.getName() );
				jQuery(thisElement.getSelector()).removeClass('edit-mode');
				jQuery(thisElement.getSelector()).find('.content').show();
				jQuery(thisElement.getSelector()).find('.popup-button').show();
				jQuery(thisElement.getSelector()).find('.popup-content').hide();
			}
		}
		
		setEditMode(true);
		
		var popupContent = jQuery('<div>').addClass('edit-days').appendTo( jQuery(thisElement.getSelector()).find('.popup-content') );
		
		var titles = jQuery('<div>').addClass('line-item').appendTo(popupContent);
		jQuery.each(thisElement.days, function(index, obj) {
			jQuery('<span>').addClass('title')
			.html(obj.title)
			.appendTo( titles );
		});
		
		var buttons = jQuery('<div>').addClass('line-item').appendTo(popupContent);
		jQuery.each(thisElement.days, function(index, obj) {
				var button = jQuery('<span>').addClass('button').addClass('button-day').attr('day_value', obj.day)
				.append( jQuery('<span>').addClass('button-inner') )
				.click(dayClickHandle).appendTo( buttons );
				
				if (item.days.indexOf(obj.day) >= 0) {
					button.addClass('active');
				};
				
		});
		
		var days = jQuery('<div>').addClass('line-item').appendTo( popupContent );
		jQuery('<span>').addClass('item').append( jQuery('<span>').addClass('days').append( jQuery('<span>').addClass('inner-value').html('') )).appendTo( days );
		
		var actionButtons = jQuery('<div>').addClass('line-item').appendTo(popupContent);
		jQuery('<span>').addClass('button-container').append( jQuery('<span>').addClass('button').addClass('button-cancel').append( jQuery('<span>').addClass('button-inner'))
		.mousedown(function(e){ jQuery(e.target).parent().addClass('active'); })
		.mouseup(function(e){ jQuery(e.target).parent().removeClass('active'); })
		.mouseleave(function(e){ jQuery(e.target).parent().removeClass('active'); })
		.click(function() {
			setEditMode(false);
		})).appendTo( actionButtons );
		
		jQuery('<span>').addClass('button-container').append( jQuery('<span>').addClass('button').addClass('button-save').append( jQuery('<span>').addClass('button-inner'))
		.mousedown(function(e){ jQuery(e.target).parent().addClass('active'); })
		.mouseup(function(e){ jQuery(e.target).parent().removeClass('active'); })
		.mouseleave(function(e){ jQuery(e.target).parent().removeClass('active'); })
		.click(function() {
			
			var hourValue = item.time.substring(0,2);
			var minuteValue = item.time.substring(3,5);
			
			var days = [];
			jQuery.each(getSelectedDays(), function(index, obj){
				days.push(obj);
			});
			var daysString = '-';
			if (days.length > 0) {
				daysString = days.join();
			}
			thisElement.event_SETTIME(id, '0 ' + minuteValue + ' ' + hourValue + ' * * ' + daysString );
			
			setEditMode(false);
		})).appendTo( actionButtons );
		
		setSelectedDays();
	},
	setFullscreenMode : function(fullscreenMode) {
		if (!fullscreenMode) {
			if (this.listScroller) {
				this.listScroller.refresh();
			}
			if (nxi.isLayoutFloatMode()) {
				jQuery(this.getSelector()).find('.list').hide();
				jQuery(this.getSelector()).find('.content').show();
			} else {
				jQuery(this.getSelector()).find('.list').slideUp(400);
				jQuery(this.getSelector()).find('.content').slideDown(400);
			}
			jQuery(this.getSelector()).find('.popup-content').html('');
			jQuery(this.getSelector()).removeClass('edit-mode');
			jQuery(this.getSelector()).find('.popup-button').slideDown(400);
		} else {
			if (nxi.isLayoutFloatMode()) {
				jQuery(this.getSelector()).find('.list').show();
			} else {
				jQuery(this.getSelector()).find('.list').slideDown(400);
			}
		}
		this._super( arguments, fullscreenMode);
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
		this.setList();
	},
	event_ADDTIME : function(_trigger, _cron) {
		this.fireEvent({ eventName : 'ADDTIME', params : { trigger : encodeURIComponent(_trigger), value : encodeURIComponent(_cron) } });
	},
	event_SETTIME : function(id, _cron) {
		this.fireEvent({ eventName : 'SETTIME', params : { id : id, value : encodeURIComponent(_cron) } });
	},
	event_GETALL : function() {
		this.fireEvent({ eventName : 'GETALL', params : {} });
	},
	event_GETTIME : function(id) {
		this.fireEvent({ eventName : 'GETTIME', params : {id: id} });
	},
	event_DELETETIME : function(id) {
		this.fireEvent({ eventName : 'DELETETIME', params : { id : id } });
	},
	// define node based status
	status_DEFINITION : function(){
		var data = this.getNodeStatusData('DEFINITION');
		if (jQuery.isArray(data)) {
			data = data[data.length-1];
		}
		return data ? eval(data.value) : false;
	}
});

/* SonosNode */

SonosNode = $.klass(Node, {
	nodeElement: false,
	intervalId: null,
	intervalCount: 0,
	// constructor
	init: function( nodeObject ) {
		this._super( arguments, nodeObject);
	},
	// create ui elements
	initUI : function() {
		
		var thisElement = this;
		this.nodeElement = this._super( arguments);
		
		this.nodeElement.addClass('sonos-player');
		
		var menuButtonContainer = jQuery('<span>').addClass('sources-container').addClass('button-container').addClass('menu').appendTo( this.nodeElement.find('.content') );
		
		jQuery('<span>').addClass('buttonwide').addClass('button').addClass('button-sources').html('')
		.mousedown(function(e){ jQuery(e.target).addClass('active'); })
		.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
		.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
		.click(function(e){
			var node = thisElement;
			//console.log(node);
			node.showSourcesMenu();
		}).appendTo(menuButtonContainer);
/*
 * jQuery('<span>').addClass('button').addClass('button-menu').html('')
 * .mousedown(function(e){ jQuery(e.target).addClass('active'); })
 * .mouseup(function(e){ jQuery(e.target).removeClass('active'); })
 * .mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
 * .click(function(e){ var node = thisElement; console.log(node);
 * }).appendTo(menuButtonContainer);
 */		
		jQuery('<span>').addClass('buttonwide').addClass('button').addClass('button-tracks').html('')
		.mousedown(function(e){ jQuery(e.target).addClass('active'); })
		.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
		.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
		.click(function(e){
			var node = thisElement;
			node.showTracksMenu();
		}).appendTo(menuButtonContainer);

		
		var infoContainer = jQuery('<div>').addClass('info-container').appendTo( this.nodeElement.find('.content') );
		jQuery('<span>').addClass('info-logo').appendTo( infoContainer );
		jQuery('<span>').addClass('info-title').html('-').appendTo( infoContainer );
		jQuery('<span>').addClass('info-subtitle').html('-').appendTo( infoContainer );
		
		var positionContainer = jQuery('<div>').addClass('position-container').css('opacity', '0').appendTo( this.nodeElement.find('.content') );
		jQuery('<span>').addClass('label-positon').addClass('left').html('0:00').appendTo( positionContainer );
		jQuery('<span>').addClass('label-positon').addClass('middle').html('0:00').appendTo( positionContainer );
		jQuery('<span>').addClass('label-positon').addClass('right').html('0:00').appendTo( positionContainer );
		jQuery('<span>').addClass('position').append( jQuery('<span>').addClass('position-inner') ).appendTo( positionContainer );
		
		var controlsButtonContainer = jQuery('<span>').addClass('control-container').addClass('button-container').addClass('controls').appendTo( this.nodeElement.find('.content') );
		
		jQuery('<span>').addClass('button').addClass('button-prev').html('')
		.mousedown(function(e){ jQuery(e.target).addClass('active'); })
		.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
		.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
		.click(function(e){
			var node = thisElement;
			LOG.log(node);
			node.event_PREVIOUS();
		}).appendTo(controlsButtonContainer);
		
		jQuery('<span>').addClass('button').addClass('button-play').html('')
		.mousedown(function(e){ jQuery(e.target).addClass('active'); })
		.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
		.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
		.click(function(e){
			var node = thisElement;
			// if (nodeElement.hasClass('status-RUNNING-ON')) {
			if (node.status_TRANSPORTSTATE() == "PLAYING") {
				node.event_PAUSE();
			} else {
				node.event_PLAY();
			}
		}).appendTo(controlsButtonContainer);
		
		jQuery('<span>').addClass('button').addClass('button-next').html('')
		.mousedown(function(e){ jQuery(e.target).addClass('active'); })
		.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
		.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
		.click(function(e){
			var node = thisElement;
			node.event_NEXT();
		}).appendTo(controlsButtonContainer);
		
		var sliderContainer = jQuery('<div>').addClass('slider-container')
		.mousedown(function(e){ jQuery(e.target).addClass('active'); })
		.mouseup(function(e){ jQuery(e.target).removeClass('active'); })
		.mouseleave(function(e){ jQuery(e.target).removeClass('active'); })
		.click(function(e){
			var node = thisElement;
		})
		
		jQuery('<div>').addClass('slider').appendTo(sliderContainer)
		.slider(
			{ 
				orientation: "horizontal",
				range: "min",
				min : 0,
				max : 99,
				slide: function( event, ui ) {
					var value = ui.value;
					if (window.volumeSliderTimer) {
						clearTimeout(window.volumeSliderTimer);
						window.volumeSliderTimer = null;
					}
					window.volumeSliderTimer = setTimeout(function(){
						thisElement.event_SETVOLUME(value);
						thisElement.set_status_CURRENTVOLUME(value);
					},20);
				},
				start: function( event, ui ) {
					window.__slider_dragging = true;
					if (window.__contentScroller) {
						window.__contentScroller.disable();
					}
				},
				stop: function( event, ui ) {
					window.volumeSliderTimer = setTimeout(function(){
						window.__slider_dragging = false;
					},100);
					if (window.__contentScroller) {
						window.__contentScroller.enable();
					}
				}
			}
		); 
		sliderContainer.appendTo( this.nodeElement.find('.content') );

		var volumeButtonContainer = jQuery('<span>').addClass('volume-container').addClass('button-container').addClass('menu').appendTo( this.nodeElement.find('.content') );
		
		jQuery('<span>').addClass('buttonwide').addClass('button').addClass('button-voldown').html('')
		.bind('mousedown touchstart', function(e){ 
			jQuery(e.target).addClass('active'); 
			thisElement.event_VOLDOWN();
			thisElement.intervalCount = 0;
			thisElement.intervalId = setInterval(function(e) {
				thisElement.event_VOLDOWN();
				thisElement.intervalCount++;
				if (thisElement.intervalCount == 1) {
					clearInterval(thisElement.intervalId);
					thisElement.intervalId = setInterval(function(e) {
						thisElement.event_VOLDOWN();
						thisElement.intervalCount++;
					}, 150)
				}
			}, 600)
		})
		.bind('mouseup touchend', function(e){ 
				
			jQuery(e.target).removeClass('active'); 
			clearInterval(thisElement.intervalId);
			thisElement.intervalId = null;
			thisElement.intervalCount = 0;
		})
		.mouseleave(function(e){
			jQuery(e.target).removeClass('active');
			if (thisElement.intervalId != null) {
				clearInterval(thisElement.intervalId);
				thisElement.intervalId = null;
			}
		})
/*		.click(function(e){
			var node = thisElement;
			node.event_VOLDOWN();
		})*/
		.appendTo(volumeButtonContainer);

		jQuery('<span>').addClass('buttonwide').addClass('button').addClass('button-volup').html('')
		.bind('mousedown touchstart', function(e){ 
			jQuery(e.target).addClass('active'); 
			thisElement.event_VOLUP();
			thisElement.intervalCount = 0;
			thisElement.intervalId = setInterval(function(e) {
				thisElement.event_VOLUP();
				thisElement.intervalCount++;
				if (thisElement.intervalCount == 1) {
					clearInterval(thisElement.intervalId);
					thisElement.intervalId = setInterval(function(e) {
						thisElement.event_VOLUP();
						thisElement.intervalCount++;
					}, 150)
				}
			}, 600)
		})
		.bind('mouseup touchend', function(e){ 
			jQuery(e.target).removeClass('active'); 
			clearInterval(thisElement.intervalId);
			thisElement.intervalId = null;
			thisElement.intervalCount = 0;
		})
		.mouseleave(function(e){ 
			jQuery(e.target).removeClass('active'); 
			if (thisElement.intervalId != null) {
				clearInterval(thisElement.intervalId);
				thisElement.intervalId = null;
			}
		})
/*		.click(function(e){
			console.log("Click");
			var node = thisElement;
			node.event_VOLUP();
		})*/
		.appendTo(volumeButtonContainer);

		this.updateNodeVisuals();
		return this.nodeElement;
	},
	// update ui elements
	updateNodeVisuals : function() {
		this._super( arguments);
		var yepNope = [];
		yepNope.push({
			test : (this.status_TRANSPORTSTATE() == 'PLAYING') || (this.status_TRANSPORTSTATE() == 'TRANSITIONING'),
			yep : 'status-RUNNING-ON',
			nope : 'status-RUNNING-OFF'
		});
		Node.yepNope('#'+ this.getUid(), yepNope);
		var yeNo = [];
		yeNo.push({
			test : (this.status_ISBUSY() == 'true'),
			yep : 'status-RUNNING-BUSY',
			nope : ''
		});
		Node.yepNope('#' + this.getUid(), yeNo);
		
		if (!window.__slider_dragging) {
			var volume = isNaN(parseInt(this.status_CURRENTVOLUME())) ? 0 : parseInt(this.status_CURRENTVOLUME());
			jQuery(this.getSelector()).find('.ui-slider').slider( "value", volume );
		}
		
		var positionContainer = jQuery(this.getSelector()).find('.position-container');
		if (this.status_DURATION() < 1) {
			if (parseInt(positionContainer.css('opacity')) > 0) {
				positionContainer.css('opacity' , 0.0);	
			};
			jQuery(this.getSelector()).find('.button-prev').addClass('disabled');
			jQuery(this.getSelector()).find('.button-next').addClass('disabled');
		} else {
			if (parseInt(positionContainer.css('opacity')) < 1) {
				positionContainer.css('opacity' , 1.0);		
			};
			jQuery(this.getSelector()).find('.button-prev').removeClass('disabled');
			jQuery(this.getSelector()).find('.button-next').removeClass('disabled');
			
			var progress = this.status_PROGRESS();
			var duration = this.status_DURATION();
			// var leftValue = Math.round(duration/100*progress);
			var leftValue = progress;
			var rightValue = duration - leftValue;
			
			var posElem = jQuery(this.getSelector()).find('.position');
			var posElementWidth = posElem.width();
			var width = posElementWidth * (progress / duration);
			jQuery(this.getSelector()).find('.position-inner').css('width', width + 'px' );
			
			var secsToTime = function(secs){
				var divisor_for_minutes = secs % (60 * 60);
				var minutes = Math.floor(divisor_for_minutes / 60);
				minutes = isNaN(minutes) ? '0' : minutes;

				var divisor_for_seconds = divisor_for_minutes % 60;
				var seconds = Math.ceil(divisor_for_seconds);
				seconds = isNaN(seconds) ? '00' : (seconds < 10 ? '0' : '') + seconds;
				return minutes + ':' + seconds;
			}
			
			jQuery(this.getSelector()).find('.label-positon.left').html( secsToTime(leftValue) );
			jQuery(this.getSelector()).find('.label-positon.middle').html( secsToTime(duration) );
			jQuery(this.getSelector()).find('.label-positon.right').html( '-' + secsToTime(rightValue) );
		}
		
		var infoContainer = jQuery(this.getSelector()).find('.info-container');
		if (this.status_PROGRESS() < 1) {
			if (parseInt(infoContainer.css('opacity')) > 0) {
				// infoContainer.css('opacity' , 0.0);
			};
		} else {
			if (parseInt(infoContainer.css('opacity')) < 1) {
				// infoContainer.css('opacity' , 1.0);
			};
			
			var track = this.status_TRACK();
			var title = infoContainer.find('.info-title');
			var subTitle = infoContainer.find('.info-subtitle');
			var trackImage = infoContainer.find('.info-logo');
			if (track && title.html() != track.source) {
				title.html(track.source);
			}
			if (track && subTitle.html() != track.title) {
				subTitle.html(track.title);
			}
			if (track) {
				var newBgImage = "url("+track.img+")";
				trackImage
				if (trackImage.data('bgImage') != newBgImage) {
					trackImage.data('bgImage', newBgImage); 
					LOG.log('#####set bg image');
					trackImage.css('background-image', newBgImage);
				}
			}
			
		}
		var buttonContainer = jQuery(this.getSelector()).find('.button-container controls');
		var isGroupMaster = this.status_ISGROUPMASTER();
		if (isGroupMaster == 'true') {
			jQuery(this.getSelector()).find('.button.button-play').removeClass('disabled');
			jQuery(this.getSelector()).find('.button.button-play').removeClass('removed');
			if (this.status_ISBUSY() == 'true') {
				jQuery(this.getSelector()).find('.button.button-prev').addClass('disabled');
				jQuery(this.getSelector()).find('.button.button-next').addClass('disabled');
				jQuery(this.getSelector()).find('.button.button-sources').addClass('disabled');
				jQuery(this.getSelector()).find('.button.button-tracks').addClass('disabled');
			} else {
				jQuery(this.getSelector()).find('.button.button-prev').removeClass('disabled');
				jQuery(this.getSelector()).find('.button.button-next').removeClass('disabled');
				jQuery(this.getSelector()).find('.button.button-sources').removeClass('disabled');
				jQuery(this.getSelector()).find('.button.button-tracks').removeClass('disabled');
			}
			jQuery(this.getSelector()).find('.button.button-prev').removeClass('removed');
			jQuery(this.getSelector()).find('.button.button-next').removeClass('removed');
			jQuery(this.getSelector()).find('.button.button-sources').removeClass('removed');
			jQuery(this.getSelector()).find('.button.button-tracks').removeClass('removed');

			jQuery(this.getSelector()).find('.control-container').removeClass('removed');
			jQuery(this.getSelector()).find('.sources-container').removeClass('removed');
			jQuery(this.getSelector()).find('.content').removeClass('small');
		} else {
			jQuery(this.getSelector()).find('.button.button-prev').addClass('removed');
			jQuery(this.getSelector()).find('.button.button-play').addClass('removed');
			jQuery(this.getSelector()).find('.button.button-next').addClass('removed');
			jQuery(this.getSelector()).find('.button.button-sources').addClass('removed');
			jQuery(this.getSelector()).find('.button.button-tracks').addClass('removed');
			
			jQuery(this.getSelector()).find('.control-container').addClass('removed');
			jQuery(this.getSelector()).find('.sources-container').addClass('removed');
			jQuery(this.getSelector()).find('.content').addClass('small');
		}
		var progress = this.status_PROGRESS();
		
	},
	event_SETVOLUME : function(volume) {
		this.fireEvent({ eventName : 'SetVolume', params : { 'DesiredVolume' : volume }});
	},
	event_PAUSE : function() {
		this.fireEvent({ eventName : 'Pause', params : {} });
	},
	event_PLAY : function() {
		this.fireEvent({ eventName : 'Play', params : {} });
	},
	event_PREVIOUS : function() {
		this.fireEvent({ eventName : 'Previous', params : {} });
	},
	event_NEXT : function(volume) {
		this.fireEvent({ eventName : 'Next', params : {} });
	},
	event_VOLUP : function() {
		this.fireEvent({ eventName : 'VolumeUp', params : {} });
	},
	event_MUTE : function() {
		this.fireEvent({ eventName : 'Mute', params : {} });
	},
	event_VOLDOWN : function() {
		this.fireEvent({ eventName : 'VolumeDown', params : {} });
	},
	event_SELECTSOURCE : function(id) {
		this.fireEvent({ eventName : 'SelectSource', params : { value : id } });
	},
	event_SELECTTRACK : function(id) {
		this.fireEvent({ eventName : 'SelectTrack', params : { value : id } });
	},
	status_CURRENTVOLUME : function(){
		if (this.status_ISGROUPMASTER() == 'true') {
			return this.getNodeStatusValue('CurrentGroupVolume');
		} else {
			return this.getNodeStatusValue('CurrentVolume');
		}
	},
	set_status_CURRENTVOLUME : function(volume){
		if (this.status_ISGROUPMASTER() == 'true') {
			this._nodeStatus.CurrentGroupVolume.value = volume;
		} else {
			this._nodeStatus.CurrentVolume.value = volume; 
		}
	},
	status_DURATION : function(){
		return parseInt(this.getNodeStatusValue('Duration'));
	},
	status_PROGRESS : function(){
		return parseInt(this.getNodeStatusValue('Progress'));
	},
	status_TRACK : function(){
		var data = this.getNodeStatusData('Track');
		if (jQuery.isArray(data)) {
			data = data[data.length-1];
		}
		return data;
	},
	status_TRANSPORTSTATE : function(){
		var data = this.getNodeStatusData('TransportState');
		if (typeof data === "undefined") {
			return "STOPPED";
		}
	    if (jQuery.isArray(data)) {
	    	data = data[data.length-1];
	    }
	    return data.value;
	},
	status_ISGROUPMASTER : function(){
		var data = this.getNodeStatusData('IsGroupMaster');
		if (typeof data === "undefined") {
			return true;
		}
		if (jQuery.isArray(data)) {
			data = data[data.length-1];
		}
		return data.value;
	},
	status_ISBUSY : function(){
		var data = this.getNodeStatusData('IsBusy');
		if (typeof data === "undefined") {
			return true;
		}
		if (jQuery.isArray(data)) {
			data = data[data.length-1];
		}
		return data.value;
	},
	status_SourceList : function() {
		var data = this.getNodeStatusData('SourceList');
		if (typeof data === "undefined") {
			return '';
		}
		if (jQuery.isArray(data)) {
			data = data[data.length-1];
		}
		return data.value;
	},
	status_PlayList : function() {
		var data = this.getNodeStatusData('PlayList');
		if (typeof data === "undefined") {
			return '';
		}
		if (jQuery.isArray(data)) {
			data = data[data.length-1];
		}
		return data.value;
	},
	status_RadioList : function() {
		var data = this.getNodeStatusData('RadioList');
		if (typeof data === "undefined") {
			return '';
		}
		if (jQuery.isArray(data)) {
			data = data[data.length-1];
		}
		return data.value;
	},
	status_MODE : function() {
		var data = this.getNodeStatusData('mode');
		if (typeof data === "undefined") {
			return '';
		}
		if (jQuery.isArray(data)) {
			data = data[data.length-1];
		}
		return data.value;		
	},
	showTracksMenu : function() {
		var thisElement = this;
		var strs = [];

		var div = $('<nav class="sonosmenu">').css({
			'top': (thisElement.nodeElement.offset().top + $('#content').scrollTop() + 10) + 'px',
			'left': (thisElement.nodeElement.offset().left + $('#content').scrollLeft() - 10) + 'px'});

		var list = document.createElement("ul");
		div.append(list);
		
		var data;
		if (this.status_MODE() == "INTERNETRADIO") {
			data = $.parseJSON(this.status_RadioList());
		} else {
			data = $.parseJSON(this.status_PlayList());
		}
		for (var i in data) {
		  var anchor = document.createElement("a");
		  anchor.innerText = data[i].title;

		  var elem = document.createElement("li");
		  elem.appendChild(anchor);
		  list.appendChild(elem);
		  elem.trackId = data[i].id;
		  
		  elem.onclick = function(e) {
			$('#nodes').unbind("click.removelist");
			div.remove();
			//console.log(e.currentTarget.trackId);
			var node = thisElement;
			node.event_SELECTTRACK(e.currentTarget.trackId);
		  };
		}

		$('#nodes').append(div);

		setTimeout(function() {
			$('#nodes').bind('click.removelist', function() {
				$('#nodes').unbind('click.removelist');
				div.remove();			
			});			
		}, 200);
	}, 
	showSourcesMenu : function() {
		var thisElement = this;
		var strs = [];

		var div = $('<nav class="sonosmenu">').css({
			'top': (thisElement.nodeElement.offset().top + $('#content').scrollTop() + 10) + 'px',
			'left': (thisElement.nodeElement.offset().left + $('#content').scrollLeft() - 10) + 'px'});
// 'top': (Number(thisElement.getTop()) + $('#content').scrollTop()) + 'px',
// 'left': (Number(thisElement.getLeft())) + 'px'});
		
		
		var list = document.createElement("ul");
		div.append(list);
		
		var data = $.parseJSON(this.status_SourceList());
		for (var dat in data) {
			//console.log(data[dat].source);
			strs.push(data[dat].source);
		}
		
		
		for (var i in data) {
		  var anchor = document.createElement("a");
		  anchor.innerText = data[i].source;

		  var elem = document.createElement("li");
		  elem.appendChild(anchor);
		  list.appendChild(elem);
		  elem.sourceId = data[i].id;
		  
		  elem.onclick = function(e) {
			$('#nodes').unbind("click.removelist");
			div.remove();
			//console.log(e.currentTarget.sourceId);
			var node = thisElement;
			node.event_SELECTSOURCE(e.currentTarget.sourceId);
		  };

		}

		$('#nodes').append(div);

		setTimeout(function() {
			$('#nodes').bind('click.removelist', function() {
				$('#nodes').unbind('click.removelist');
				div.remove();			
			});			
		}, 200);

	}
});
